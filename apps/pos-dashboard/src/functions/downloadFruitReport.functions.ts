import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { ZitePdf } from 'zitejs/pdf';
import { assertFruit } from '../lib/fruitAccess.server';
import { eachDay, kes, renderDailyReportHtml, type ReportDay } from '@project/components/report/dailyHtml';

const DAY = (col: string) => `to_char(${col} AT TIME ZONE 'Africa/Nairobi', 'YYYY-MM-DD')`;
const n = (v: unknown) => Number(v ?? 0) || 0;

export const downloadFruitReport = signedInFn({
  method: 'POST',
  description: 'Builds one compiled PDF with a day-by-day summary of sales, deliveries, commissions, debt collected, stock received and spoilage',
})
  .validator(z.object({ from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }))
  .handler(async ({ data, context }) => {
    await assertFruit(context.user.id, 'reports', 'export');
    const days = eachDay(data.from, data.to);
    if (!days.length) throw new Error('Pick a valid date range');
    const start = new Date(`${days[0]}T00:00:00+03:00`).toISOString();
    const end = new Date(Date.parse(`${days[days.length - 1]}T00:00:00+03:00`) + 86400000).toISOString();
    const params = [start, end];
    const q = (query: string, p: unknown[] = params) => zite.sql({ query, params: p }).then(r => r.rows as any[]);

    const [sales, items, debts, receipts, spoil, typed, courier] = await Promise.all([
      q(`SELECT ${DAY('s."saleDate"')} AS d, s."receiptNumber" AS no, s."paymentMethod" AS pm, s."totalAmount" AS total, s."costOfGoods" AS cogs,
           s."riderName" AS rider, s."riderType" AS rtype, s."deliveryFee" AS fee, s."riderCharge" AS charge, s."commission" AS comm
         FROM "ProduceSales" s WHERE s."saleDate" >= $1 AND s."saleDate" < $2 ORDER BY s."saleDate"`),
      q(`SELECT ${DAY('s."saleDate"')} AS d, COALESCE(p."productName", 'Unknown') AS name, i."unitName" AS unit, SUM(i."quantity") AS qty, SUM(i."lineTotal") AS amount
         FROM "ProduceSales" s JOIN "ProduceSaleItemsProduceSales" ls ON ls."produceSalesId" = s.id JOIN "ProduceSaleItems" i ON i.id = ls."produceSaleItemsId"
         LEFT JOIN "ProduceProductsProduceSaleItems" lp ON lp."produceSaleItemsId" = i.id LEFT JOIN "ProduceProducts" p ON p.id = lp."produceProductsId"
         WHERE s."saleDate" >= $1 AND s."saleDate" < $2 GROUP BY 1, 2, 3 ORDER BY 1, 5 DESC`),
      q(`SELECT ${DAY('d."paidAt"')} AS d, d."amount" AS amount, d."method" AS method FROM "DebtPayments" d WHERE d."paidAt" >= $1 AND d."paidAt" < $2`),
      q(`SELECT ${DAY('r."receivedAt"')} AS d, r."receiptNumber" AS no, r."supplierName" AS supplier, r."quantityReceived" AS qty, r."totalCost" AS cost
         FROM "StockReceipts" r WHERE r."receivedAt" >= $1 AND r."receivedAt" < $2 ORDER BY r."receivedAt"`),
      q(`SELECT to_char(l."date", 'YYYY-MM-DD') AS d, l."reason" AS reason, l."quantityLost" AS qty, l."lostValue" AS value
         FROM "SpoilageLog" l WHERE l."date" >= $1::date AND l."date" <= $2::date`, [days[0], days[days.length - 1]]),
      q(`SELECT "day" AS d, "collection" AS collection, "expenses" AS expenses, "debtsPaid" AS paid, "unpaid" AS unpaid, "outstandingDebts" AS owed, "notes" AS notes
         FROM "DailyRecords" WHERE "day" >= $1 AND "day" <= $2`, [days[0], days[days.length - 1]]),
      q(`SELECT ${DAY('"purchaseDate"')} AS d, "purchaseNumber" AS no, "supplierName" AS supplier, "courierFee" AS fee
         FROM "ProducePurchases" WHERE "courierFee" > 0 AND "status" <> 'Cancelled' AND "purchaseDate" >= $1 AND "purchaseDate" < $2 ORDER BY "purchaseDate"`),
    ]);

    const by = (rows: any[], d: string) => rows.filter(r => r.d === d);
    const T = { sales: 0, fees: 0, charges: 0, comm: 0, debt: 0, bills: 0, spoil: 0, cogs: 0, courier: 0 };
    const reportDays: ReportDay[] = days.map(d => {
      const s = by(sales, d), it = by(items, d), dp = by(debts, d), rc = by(receipts, d), sp = by(spoil, d), cf = by(courier, d);
      const sum = (rows: any[], k: string) => rows.reduce((a, r) => a + n(r[k]), 0);
      const t = { sales: sum(s, 'total'), fees: sum(s, 'fee'), charges: sum(s, 'charge'), comm: sum(s, 'comm'), debt: sum(dp, 'amount'), bills: sum(rc, 'cost'), spoil: sum(sp, 'value'), cogs: sum(s, 'cogs'), courier: sum(cf, 'fee') };
      (Object.keys(T) as (keyof typeof T)[]).forEach(k => { T[k] += t[k]; });
      const credit = s.filter(r => r.pm === 'Store Credit').reduce((a, r) => a + n(r.total), 0);
      const net = t.sales + t.fees - t.charges - t.comm - t.cogs - t.spoil - t.courier;
      const deliveries = s.filter(r => r.rider);
      const hand = by(typed, d)[0];
      return {
        date: d,
        summary: [
          { label: 'Sales', value: kes(t.sales) }, { label: 'Receipts', value: String(s.length) },
          { label: 'On store credit', value: kes(credit) }, { label: 'Debt collected', value: kes(t.debt) },
          { label: 'Delivery fees', value: kes(t.fees) }, { label: 'Rider charges', value: kes(t.charges) },
          { label: 'Commissions', value: kes(t.comm) }, { label: 'Cost of goods', value: kes(t.cogs) },
          { label: 'Stock bought (bills)', value: kes(t.bills) }, { label: 'Courier fees on purchases', value: kes(t.courier) }, { label: 'Spoilage', value: kes(t.spoil) },
          { label: 'Gross profit', value: kes(net), tone: net >= 0 ? 'pos' : 'neg' },
        ],
        sections: [
          ...(hand ? [{ title: 'Daily record (typed by hand)', note: hand.notes || undefined, columns: ['Collection', 'Expenses', 'Debts paid', 'Cash in hand', 'Unpaid', 'Outstanding debts'], numeric: [0, 1, 2, 3, 4, 5],
            rows: [[kes(hand.collection), kes(hand.expenses), kes(hand.paid), kes(n(hand.collection) + n(hand.paid) - n(hand.expenses)), kes(hand.unpaid), kes(hand.owed)]] }] : []),
          { title: 'Products sold', columns: ['Product', 'Unit', 'Qty', 'Amount'], numeric: [2, 3], rows: it.map(r => [r.name, r.unit || '', n(r.qty), kes(r.amount)]), total: kes(t.sales) },
          { title: 'Sales', columns: ['Receipt', 'Payment', 'Total'], numeric: [2], rows: s.map(r => [r.no ?? '', r.pm || '', kes(r.total)]) },
          { title: 'Deliveries, rider charges & commissions', columns: ['Receipt', 'Rider', 'Delivery fee', 'Rider charge', 'Commission'], numeric: [2, 3, 4],
            rows: deliveries.map(r => [r.no ?? '', `${r.rider} (${r.rtype || ''})`, kes(r.fee), kes(r.charge), kes(r.comm)]) },
          { title: 'Debt payments received', columns: ['Method', 'Amount'], numeric: [1], rows: dp.map(r => [r.method || '', kes(r.amount)]), total: kes(t.debt) },
          { title: 'Stock received (bills)', columns: ['Receipt', 'Supplier', 'Qty', 'Cost'], numeric: [2, 3], rows: rc.map(r => [r.no ?? '', r.supplier || '', n(r.qty), kes(r.cost)]), total: kes(t.bills) },
          ...(cf.length ? [{ title: 'Courier fees on purchases', columns: ['Purchase order', 'Supplier', 'Fee'], numeric: [2], rows: cf.map(r => [r.no ?? '', r.supplier || '', kes(r.fee)]), total: kes(t.courier) }] : []),
          { title: 'Spoilage', columns: ['Reason', 'Qty lost', 'Value'], numeric: [1, 2], rows: sp.map(r => [r.reason || '', n(r.qty), kes(r.value)]), total: kes(t.spoil) },
        ],
      };
    });

    const net = T.sales + T.fees - T.charges - T.comm - T.cogs - T.spoil - T.courier;
    const html = renderDailyReportHtml({
      business: 'Sayari Matunda', subtitle: 'Daily report', from: days[0], to: days[days.length - 1], days: reportDays,
      overall: [
        { label: 'Sales', value: kes(T.sales) }, { label: 'Delivery fees', value: kes(T.fees) }, { label: 'Rider charges', value: kes(T.charges) },
        { label: 'Commissions', value: kes(T.comm) }, { label: 'Debt collected', value: kes(T.debt) }, { label: 'Cost of goods', value: kes(T.cogs) },
        { label: 'Stock bought (bills)', value: kes(T.bills) }, { label: 'Courier fees on purchases', value: kes(T.courier) }, { label: 'Spoilage', value: kes(T.spoil) },
        { label: 'Gross profit', value: kes(net), tone: net >= 0 ? 'pos' : 'neg' },
      ],
    });
    const { url } = await ZitePdf.renderHtml({ html, filename: `sayari-report-${days[0]}${days.length > 1 ? `-to-${days[days.length - 1]}` : ''}.pdf` });
    return { url };
  });
