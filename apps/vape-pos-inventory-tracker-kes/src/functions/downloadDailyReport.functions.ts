import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { ZitePdf } from 'zitejs/pdf';
import { assertCan } from '../lib/permissions';
import { eachDay, kes, renderDailyReportHtml, type ReportDay, type ReportChapter } from '@project/components/report/dailyHtml';
import { ensureStorages } from '../lib/storages';
import { qtyIn } from '../lib/storageMath';

const DAY = (col: string) => `to_char(${col} AT TIME ZONE 'Africa/Nairobi', 'YYYY-MM-DD')`;
const n = (v: unknown) => Number(v ?? 0) || 0;

export const downloadDailyReport = signedInFn({
  method: 'POST',
  description: 'Builds one compiled PDF with a day-by-day summary of sales, income, expenses, petty cash, commissions and bills',
})
  .validator(z.object({ from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), branchId: z.string().optional() }))
  .handler(async ({ data, context }) => {
    await assertCan(context.user.id, ['dailyReports'], 'export');
    const days = eachDay(data.from, data.to);
    if (!days.length) throw new Error('Pick a valid date range');
    const start = new Date(`${days[0]}T00:00:00+03:00`).toISOString();
    const end = new Date(Date.parse(`${days[days.length - 1]}T00:00:00+03:00`) + 86400000).toISOString();

    let branchName = 'All outlets';
    let isMain = false;
    if (data.branchId) {
      const b = await zite.branches.findOne({ id: data.branchId });
      branchName = b?.branchName || 'Outlet';
      isMain = String(b?.isMainBranch) === 'true';
    }
    // Rows of the outlet, plus legacy rows with no outlet when it is the main outlet.
    const scope = (link: string, col: string, alias: string) => {
      if (!data.branchId) return '';
      const has = `EXISTS (SELECT 1 FROM "${link}" l WHERE l."${col}" = ${alias}.id AND l."branchesId" = $3)`;
      return isMain ? ` AND (${has} OR NOT EXISTS (SELECT 1 FROM "${link}" l WHERE l."${col}" = ${alias}.id))` : ` AND ${has}`;
    };
    const params = data.branchId ? [start, end, data.branchId] : [start, end];
    const q = (query: string) => zite.sql({ query, params }).then(r => r.rows as any[]);

    const [sales, items, income, expenses, purchases, petty, settings] = await Promise.all([
      q(`SELECT ${DAY('s."saleDate"')} AS d, s."saleNumber" AS no, s."total" AS total, s."discount" AS discount, s."deductions" AS ded, s."deductionDetails" AS details, s."paymentMethod" AS pm, s."notes" AS notes, s."deliveryDistanceKm" AS km
         FROM "Sales" s WHERE s."saleDate" >= $1 AND s."saleDate" < $2 AND COALESCE(s."status", '') <> 'Voided'${scope('BranchesSales', 'salesId', 's')}`),
      q(`SELECT ${DAY('s."saleDate"')} AS d, COALESCE(p."productName", 'Unknown') AS name, SUM(si."quantity") AS qty, SUM(si."lineTotal") AS amount
         FROM "Sales" s JOIN "SaleItemsSales" ls ON ls."salesId" = s.id JOIN "SaleItems" si ON si.id = ls."saleItemsId"
         LEFT JOIN "ProductsSaleItems" lp ON lp."saleItemsId" = si.id LEFT JOIN "Products" p ON p.id = lp."productsId"
         WHERE s."saleDate" >= $1 AND s."saleDate" < $2 AND COALESCE(s."status", '') <> 'Voided'${scope('BranchesSales', 'salesId', 's')}
         GROUP BY 1, 2 ORDER BY 1, 4 DESC`),
      q(`SELECT ${DAY('i."incomeDate"')} AS d, i."description" AS descr, i."amount" AS amount FROM "OtherIncome" i
         WHERE i."incomeDate" >= $1 AND i."incomeDate" < $2${scope('BranchesOtherIncome', 'otherIncomeId', 'i')} ORDER BY i."incomeDate"`),
      q(`SELECT ${DAY('e."expenseDate"')} AS d, e."description" AS descr, e."amount" AS amount,
           (SELECT c."categoryName" FROM "ExpenseCategoriesOtherExpenses" lc JOIN "ExpenseCategories" c ON c.id = lc."expenseCategoriesId" WHERE lc."otherExpensesId" = e.id LIMIT 1) AS type,
           EXISTS (SELECT 1 FROM "PettyCash" pc WHERE pc."billId" = 'expense:' || e.id) AS petty
         FROM "OtherExpenses" e WHERE e."expenseDate" >= $1 AND e."expenseDate" < $2${scope('BranchesOtherExpenses', 'otherExpensesId', 'e')} ORDER BY e."expenseDate"`),
      q(`SELECT ${DAY('p."purchaseDate"')} AS d, p."purchaseNumber" AS no, p."total" AS total, p."paymentType" AS pt,
           (SELECT su."supplierName" FROM "PurchasesSuppliers" ls JOIN "Suppliers" su ON su.id = ls."suppliersId" WHERE ls."purchasesId" = p.id LIMIT 1) AS supplier,
           (SELECT c."categoryName" FROM "ExpenseCategoriesPurchases" lc JOIN "ExpenseCategories" c ON c.id = lc."expenseCategoriesId" WHERE lc."purchasesId" = p.id LIMIT 1) AS type,
           EXISTS (SELECT 1 FROM "PettyCash" pc WHERE pc."billId" = 'purchase:' || p.id) AS petty
         FROM "Purchases" p WHERE p."purchaseDate" >= $1 AND p."purchaseDate" < $2${scope('BranchesPurchases', 'purchasesId', 'p')} ORDER BY p."purchaseDate"`),
      q(`SELECT ${DAY('c."entryDate"')} AS d, c."type" AS type, c."description" AS descr, c."amount" AS amount,
           (SELECT su."supplierName" FROM "PettyCashSuppliers" ls JOIN "Suppliers" su ON su.id = ls."suppliersId" WHERE ls."pettyCashId" = c.id LIMIT 1) AS supplier
         FROM "PettyCash" c WHERE c."entryDate" >= $1 AND c."entryDate" < $2${scope('BranchesPettyCash', 'pettyCashId', 'c')} ORDER BY c."entryDate"`),
      zite.businessSettings.findOne({}),
    ]);
    // Stock is one pool shared by every outlet, so inventory figures are never outlet-scoped.
    const [products, store] = await Promise.all([
      zite.sql({ query: `SELECT p.id, p."productName" AS name, p."costPrice" AS cost, p."sellingPrice" AS price, p."stockQuantity" AS qty, p."reorderLevel" AS reorder
        FROM "Products" p WHERE COALESCE(p."status", 'Active') = 'Active'` }).then(r => r.rows as any[]),
      ensureStorages(),
    ]);

    const RIDER = /Rider \((3PL|Own)\): ([^|]+)/;
    const riderOf = (notes: unknown) => { const m = RIDER.exec(String(notes || '')); return m ? { type: m[1], name: m[2].trim(), label: `${m[2].trim()} (${m[1]})` } : null; };
    const by = <T extends { d: string }>(rows: T[], d: string) => rows.filter(r => r.d === d);
    const totals = { sales: 0, discounts: 0, commissions: 0, income: 0, expenses: 0, purchases: 0, bills: 0, petty: 0 };

    const trend: { date: string; inflow: number; outflow: number }[] = [];
    const reportDays: ReportDay[] = days.map(d => {
      const s = by(sales, d);
      const gross = s.reduce((a, r) => a + n(r.total) + n(r.discount), 0);
      const disc = s.reduce((a, r) => a + n(r.discount), 0);
      const comm = new Map<string, number>();
      for (const r of s) {
        let list: any[] = [];
        try { list = r.details ? JSON.parse(r.details) : []; } catch {}
        if (Array.isArray(list) && list.length) list.forEach(x => comm.set(String(x?.name || 'Deduction'), (comm.get(String(x?.name || 'Deduction')) || 0) + n(x?.amount)));
        else if (n(r.ded)) comm.set('Deductions', (comm.get('Deductions') || 0) + n(r.ded));
      }
      const commTotal = [...comm.values()].reduce((a, b) => a + b, 0);
      const inc = by(income, d), exp = by(expenses, d), pur = by(purchases, d), pc = by(petty, d);
      const incTotal = inc.reduce((a, r) => a + n(r.amount), 0);
      const expTotal = exp.reduce((a, r) => a + n(r.amount), 0);
      const purTotal = pur.reduce((a, r) => a + n(r.total), 0);
      const bills = pc.filter(r => r.type === 'Bill Payment');
      const billTotal = bills.reduce((a, r) => a + Math.abs(n(r.amount)), 0);
      const pettyUsed = pc.filter(r => n(r.amount) < 0).reduce((a, r) => a + Math.abs(n(r.amount)), 0);
      const net = gross - disc - commTotal + incTotal - expTotal - purTotal;
      totals.sales += gross; totals.discounts += disc; totals.commissions += commTotal; totals.income += incTotal;
      totals.expenses += expTotal; totals.purchases += purTotal; totals.bills += billTotal; totals.petty += pettyUsed;
      const it = by(items, d);
      trend.push({ date: d, inflow: gross - disc + incTotal, outflow: expTotal + purTotal + commTotal });
      return {
        date: d,
        summary: [
          { label: 'Sales (gross)', value: kes(gross) }, { label: 'Orders', value: String(s.length) },
          { label: 'Discounts', value: kes(disc) }, { label: 'Commissions & charges', value: kes(commTotal) },
          { label: 'Other income', value: kes(incTotal) }, { label: 'Expenses', value: kes(expTotal) },
          { label: 'Purchases', value: kes(purTotal) }, { label: 'Petty cash used', value: kes(pettyUsed) },
          { label: 'Bills paid', value: kes(billTotal) }, { label: 'Net', value: kes(net), tone: net >= 0 ? 'pos' : 'neg' },
        ],
        sections: [
          { title: 'Products sold', columns: ['Product', 'Qty', 'Amount'], numeric: [1, 2], rows: it.map(r => [r.name, n(r.qty), kes(r.amount)]), total: kes(it.reduce((a, r) => a + n(r.amount), 0)) },
          { title: 'Sales', columns: ['Sale #', 'Payment', 'Discount', 'Deductions', 'Total'], numeric: [2, 3, 4], rows: s.map(r => [r.no ?? '', r.pm || '', kes(r.discount), kes(r.ded), kes(r.total)]) },
          { title: 'Commissions & rider charges', columns: ['Type', 'Amount'], numeric: [1], rows: [...comm].map(([k, v]) => [k, kes(v)]), total: kes(commTotal) },
          { title: 'Other income (incl. delivery fees)', columns: ['Description', 'Amount'], numeric: [1], rows: inc.map(r => [r.descr || '', kes(r.amount)]), total: kes(incTotal) },
          { title: 'Expenses', columns: ['Type', 'Description', 'Paid from', 'Amount'], numeric: [3], rows: exp.map(r => [r.type || '—', r.descr || '', r.petty ? 'Petty cash' : 'Cash', kes(r.amount)]), total: kes(expTotal) },
          { title: 'Purchases', columns: ['Purchase #', 'Supplier', 'Type', 'Paid from', 'Total'], numeric: [4], rows: pur.map(r => [r.no ?? '', r.supplier || '', r.type || '—', r.petty ? 'Petty cash' : (r.pt || ''), kes(r.total)]), total: kes(purTotal) },
          { title: 'Deliveries', columns: ['Sale #', 'Rider', 'Distance'], numeric: [2], rows: s.filter(r => riderOf(r.notes) || n(r.km)).map(r => [r.no ?? '', riderOf(r.notes)?.label || '—', n(r.km) ? `${n(r.km).toFixed(1)} km` : '—']) },
          { title: 'Petty cash', columns: ['Type', 'Supplier', 'Description', 'Amount'], numeric: [3], rows: pc.map(r => [r.type || '', r.supplier || '', r.descr || '', kes(r.amount)]) },
        ],
      };
    });

    const net = totals.sales - totals.discounts - totals.commissions + totals.income - totals.expenses - totals.purchases;
    const chapters = buildChapters({ sales, items, income, expenses, purchases, products, store, totals });
    const best = [...trend].sort((a, b) => (b.inflow - b.outflow) - (a.inflow - a.outflow))[0];
    const topItem = sumBy(items, r => r.name, r => n(r.qty))[0];
    const topExp = sumBy(expenses, r => r.type || 'Uncategorised', r => n(r.amount))[0];
    const orders = sales.length;
    const highlights = [
      `${orders} order${orders === 1 ? '' : 's'} worth ${kes(totals.sales - totals.discounts)} after discounts${orders ? ` — ${kes((totals.sales - totals.discounts) / orders)} on average` : ''}.`,
      topItem ? `Best seller: ${topItem[0]} (${topItem[1]} sold).` : 'No products sold in this period.',
      topExp ? `Biggest expense type: ${topExp[0]} at ${kes(topExp[1])}.` : 'No expenses recorded.',
      best && days.length > 1 ? `Best day: ${best.date} with ${kes(best.inflow - best.outflow)} net.` : '',
      `Closing position for the period: ${kes(net)} ${net >= 0 ? 'ahead' : 'behind'}.`,
    ].filter(Boolean);
    const statement = [
      { label: 'Gross sales', value: kes(totals.sales) },
      { label: 'Less discounts', value: `− ${kes(totals.discounts)}` },
      { label: 'Net sales', value: kes(totals.sales - totals.discounts), strong: true },
      { label: 'Plus other income', value: kes(totals.income) },
      { label: 'Less commissions & charges', value: `− ${kes(totals.commissions)}` },
      { label: 'Less expenses', value: `− ${kes(totals.expenses)}` },
      { label: 'Less purchases', value: `− ${kes(totals.purchases)}` },
      { label: 'Net result', value: kes(net), strong: true, tone: (net >= 0 ? 'pos' : 'neg') as 'pos' | 'neg' },
    ];
    const html = renderDailyReportHtml({
      chapters, highlights, statement, trend,
      business: settings?.businessName || 'Uptown',
      subtitle: `Daily report · ${branchName}`,
      from: days[0], to: days[days.length - 1], days: reportDays,
      overall: [
        { label: 'Sales (gross)', value: kes(totals.sales) }, { label: 'Discounts', value: kes(totals.discounts) },
        { label: 'Commissions & charges', value: kes(totals.commissions) }, { label: 'Other income', value: kes(totals.income) },
        { label: 'Expenses', value: kes(totals.expenses) }, { label: 'Purchases', value: kes(totals.purchases) },
        { label: 'Petty cash used', value: kes(totals.petty) }, { label: 'Bills paid', value: kes(totals.bills) },
        { label: 'Net', value: kes(net), tone: net >= 0 ? 'pos' : 'neg' },
      ],
    });
    const { url } = await ZitePdf.renderHtml({ html, filename: `report-${days[0]}${days.length > 1 ? `-to-${days[days.length - 1]}` : ''}.pdf` });
    return { url };
  });

const share = (vals: number[]) => { const m = Math.max(0, ...vals); return vals.map(v => (m > 0 ? v / m : 0)); };
const sumBy = (rows: any[], key: (r: any) => string, val: (r: any) => number) => {
  const m = new Map<string, number>();
  rows.forEach(r => m.set(key(r), (m.get(key(r)) || 0) + val(r)));
  return [...m].sort((a, b) => b[1] - a[1]);
};

function buildChapters(d: { sales: any[]; items: any[]; income: any[]; expenses: any[]; purchases: any[]; products: any[]; store: Awaited<ReturnType<typeof ensureStorages>>; totals: Record<string, number> }): ReportChapter[] {
  const { sales, items, income, expenses, products, store, totals } = d;

  // ---- Income & expenses
  const expByType = sumBy(expenses, r => r.type || 'Uncategorised', r => n(r.amount));
  const purByType = sumBy(d.purchases, r => r.type || 'Stock purchases', r => n(r.total));
  const pettyPaid = [
    ['Expenses', expenses.filter(r => r.petty).reduce((a, r) => a + n(r.amount), 0)],
    ['Purchases', d.purchases.filter(r => r.petty).reduce((a, r) => a + n(r.total), 0)],
  ] as [string, number][];
  const incByType = sumBy(income, r => {
    const t = String(r.descr || '');
    if (t.startsWith('Delivery fee')) return 'Delivery fees';
    return (t.split(/[:\u2013-]/)[0] || 'Other').trim() || 'Other';
  }, r => n(r.amount));
  const payments = sumBy(sales, r => r.pm || 'Unspecified', r => n(r.total));
  const comm = new Map<string, number>();
  for (const r of sales) { let l: any[] = []; try { l = r.details ? JSON.parse(r.details) : []; } catch {} if (Array.isArray(l)) l.forEach(x => comm.set(String(x?.name || 'Deduction'), (comm.get(String(x?.name || 'Deduction')) || 0) + n(x?.amount))); }
  const commRows = [...comm].sort((a, b) => b[1] - a[1]);
  const netSales = totals.sales - totals.discounts;
  const outflow = totals.expenses + totals.purchases + totals.commissions;
  const money: ReportChapter = {
    title: 'Income & expenses',
    intro: 'Where the money came from and where it went across the whole period.',
    tiles: [
      { label: 'Net sales', value: kes(netSales) }, { label: 'Other income', value: kes(totals.income) },
      { label: 'Total outflow', value: kes(outflow) }, { label: 'Expense ratio', value: netSales > 0 ? `${Math.round((totals.expenses / netSales) * 100)}%` : '—' },
    ],
    sections: [
      { title: 'Expenses by type', half: true, columns: ['Type', 'Amount'], numeric: [1], rows: expByType.map(([k, v]) => [k, kes(v)]), bars: share(expByType.map(x => x[1])), total: kes(totals.expenses) },
      { title: 'Other income by type', half: true, columns: ['Type', 'Amount'], numeric: [1], rows: incByType.map(([k, v]) => [k, kes(v)]), bars: share(incByType.map(x => x[1])), total: kes(totals.income) },
      { title: 'Purchases by type', half: true, columns: ['Type', 'Amount'], numeric: [1], rows: purByType.map(([k, v]) => [k, kes(v)]), bars: share(purByType.map(x => x[1])), total: kes(totals.purchases) },
      { title: 'Paid from petty cash', half: true, columns: ['What', 'Amount'], numeric: [1], rows: pettyPaid.map(([k, v]) => [k, kes(v)]), total: kes(pettyPaid[0][1] + pettyPaid[1][1]) },
      { title: 'Sales by payment method', half: true, columns: ['Method', 'Amount'], numeric: [1], rows: payments.map(([k, v]) => [k, kes(v)]), bars: share(payments.map(x => x[1])) },
      { title: 'Commissions & charges', half: true, columns: ['Type', 'Amount'], numeric: [1], rows: commRows.map(([k, v]) => [k, kes(v)]), bars: share(commRows.map(x => x[1])), total: kes(totals.commissions) },
    ],
  };

  // ---- Inventory & stock (as it stands now)
  const { storages, stock } = store;
  const perStorage = storages.map(st => {
    let units = 0, value = 0, lines = 0;
    for (const p of products) { const q = qtyIn(st.id, p.id, n(p.qty), stock); if (q > 0) { units += q; value += q * n(p.cost); lines++; } }
    return { name: st.name, kind: st.type === 'office' ? 'Office' : st.type === 'rider' ? 'Rider' : 'Storage', lines, units, value };
  });
  const matrixStores = storages.slice(0, 6);
  const matrixRows = [...products].filter(p => n(p.qty) > 0).sort((a, b) => n(b.qty) - n(a.qty)).slice(0, 25)
    .map(p => [p.name || '', ...matrixStores.map(st => { const q = qtyIn(st.id, p.id, n(p.qty), stock); return q > 0 ? q : '—'; }), n(p.qty)]);
  const costValue = products.reduce((a, p) => a + Math.max(0, n(p.qty)) * n(p.cost), 0);
  const retailValue = products.reduce((a, p) => a + Math.max(0, n(p.qty)) * n(p.price), 0);
  const out = products.filter(p => n(p.qty) <= 0);
  const low = products.filter(p => n(p.qty) > 0 && n(p.qty) <= (n(p.reorder) || 5)).sort((a, b) => n(a.qty) - n(b.qty));
  const sold = sumBy(items, r => r.name, r => n(r.qty)).slice(0, 12);
  const valuable = [...products].map(p => ({ ...p, v: Math.max(0, n(p.qty)) * n(p.cost) })).filter(p => p.v > 0).sort((a, b) => b.v - a.v).slice(0, 12);
  const inventory: ReportChapter = {
    title: 'Inventory & stock',
    intro: 'Current stock, shared by every outlet, split across storages.',
    tiles: [
      { label: 'Stock value (cost)', value: kes(costValue) }, { label: 'Retail value', value: kes(retailValue) },
      { label: 'Potential margin', value: kes(retailValue - costValue), tone: 'pos' }, { label: 'Units in stock', value: products.reduce((a, p) => a + Math.max(0, n(p.qty)), 0).toLocaleString('en-KE') },
      { label: 'Active products', value: String(products.length) }, { label: 'Low stock', value: String(low.length), tone: low.length ? 'neg' : undefined },
      { label: 'Out of stock', value: String(out.length), tone: out.length ? 'neg' : undefined }, { label: 'Storages', value: String(storages.length) },
    ],
    sections: [
      { title: 'Stock per storage', columns: ['Storage', 'Kind', 'Products', 'Units', 'Value (cost)'], numeric: [2, 3, 4], rows: perStorage.map(s => [s.name, s.kind, s.lines, s.units.toLocaleString('en-KE'), kes(s.value)]), bars: share(perStorage.map(s => s.value)), total: kes(perStorage.reduce((a, s) => a + s.value, 0)) },
      { title: 'Stock levels by storage', note: 'Units held in each storage for the products with the most stock.', columns: ['Product', ...matrixStores.map(st => st.name), 'Total'], numeric: matrixStores.map((_, i) => i + 1).concat(matrixStores.length + 1),
        rows: matrixRows },
      { title: 'Best sellers this period', half: true, columns: ['Product', 'Qty'], numeric: [1], rows: sold.map(([k, v]) => [k, v]), bars: share(sold.map(x => x[1])) },
      { title: 'Highest stock value', half: true, columns: ['Product', 'Qty', 'Value'], numeric: [1, 2], rows: valuable.map(p => [p.name || '', n(p.qty), kes(p.v)]), bars: share(valuable.map(p => p.v)) },
      { title: 'Low stock — reorder soon', half: true, columns: ['Product', 'Left', 'Reorder at'], numeric: [1, 2], rows: low.slice(0, 20).map(p => [p.name || '', n(p.qty), n(p.reorder) || 5]), note: low.length > 20 ? `Showing 20 of ${low.length}` : undefined },
      { title: 'Out of stock', half: true, columns: ['Product'], rows: out.slice(0, 20).map(p => [p.name || '']), note: out.length > 20 ? `Showing 20 of ${out.length}` : undefined },
    ],
  };

  // ---- Deliveries & riders
  const RIDER = /Rider \((3PL|Own)\): ([^|]+)/;
  const riders = new Map<string, { name: string; type: string; orders: number; km: number; amount: number; charge: number }>();
  const kms: number[] = [];
  for (const r of sales) {
    if (n(r.km) > 0) kms.push(n(r.km));
    const m = RIDER.exec(String(r.notes || '')); if (!m) continue;
    const key = `${m[1]}|${m[2].trim().toLowerCase()}`;
    const cur = riders.get(key) || { name: m[2].trim(), type: m[1], orders: 0, km: 0, amount: 0, charge: 0 };
    cur.orders++; cur.km += n(r.km); cur.amount += n(r.total);
    let l: any[] = []; try { l = r.details ? JSON.parse(r.details) : []; } catch {}
    if (Array.isArray(l)) l.forEach(x => { if (String(x?.name || '').trim().toLowerCase() === 'rider fee') cur.charge += n(x?.amount); });
    riders.set(key, cur);
  }
  const rs = [...riders.values()].sort((a, b) => b.orders - a.orders);
  const totalKm = kms.reduce((a, b) => a + b, 0);
  const deliveryFees = income.filter(r => String(r.descr || '').startsWith('Delivery fee')).reduce((a, r) => a + n(r.amount), 0);
  const charges = rs.reduce((a, r) => a + r.charge, 0);
  const bands = [[0, 3], [3, 6], [6, 10], [10, 15], [15, Infinity]].map(([a, b]) => ({ label: b === Infinity ? `${a}+ km` : `${a}–${b} km`, count: kms.filter(k => k >= a && k < b).length }));
  const delivery: ReportChapter = {
    title: 'Deliveries & riders',
    intro: 'Rider performance, distances and delivery economics.',
    tiles: [
      { label: 'Deliveries', value: String(rs.reduce((a, r) => a + r.orders, 0) || kms.length) }, { label: 'Total distance', value: `${totalKm.toFixed(1)} km` },
      { label: 'Average trip', value: kms.length ? `${(totalKm / kms.length).toFixed(1)} km` : '—' }, { label: 'Longest trip', value: kms.length ? `${Math.max(...kms).toFixed(1)} km` : '—' },
      { label: 'Delivery fees earned', value: kes(deliveryFees) }, { label: 'Rider charges', value: kes(charges) },
      { label: 'Delivery margin', value: kes(deliveryFees - charges), tone: deliveryFees - charges >= 0 ? 'pos' : 'neg' }, { label: 'Active riders', value: String(rs.length) },
    ],
    sections: [
      { title: 'Rider performance', columns: ['Rider', 'Type', 'Orders', 'Distance', 'Avg / trip', 'Sales handled', 'Rider charge'], numeric: [2, 3, 4, 5, 6],
        rows: rs.map(r => [r.name, r.type, r.orders, `${r.km.toFixed(1)} km`, r.orders ? `${(r.km / r.orders).toFixed(1)} km` : '—', kes(r.amount), kes(r.charge)]), bars: share(rs.map(r => r.orders)) },
      { title: 'Trips by distance', half: true, columns: ['Distance', 'Trips'], numeric: [1], rows: bands.map(b => [b.label, b.count]), bars: share(bands.map(b => b.count)) },
      { title: 'Distance by rider', half: true, columns: ['Rider', 'Distance'], numeric: [1], rows: [...rs].sort((a, b) => b.km - a.km).map(r => [r.name, `${r.km.toFixed(1)} km`]), bars: share([...rs].sort((a, b) => b.km - a.km).map(r => r.km)) },
    ],
  };
  return [money, inventory, delivery];
}
