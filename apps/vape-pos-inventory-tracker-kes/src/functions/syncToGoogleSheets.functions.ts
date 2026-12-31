import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { integrations } from 'zitejs/integrations';
import { mergeIntoTabs } from '../lib/sheetArchive';
import { getDatabaseUsage, readAll, removeAll } from '../lib/dbUsage.server';

const SHEET_ID = '1bCRujv1eQXslPcZ7-yRWC4ExG75SSBri39b_-BEbDqg';
const RETENTION_DAYS = 90;

export const syncToGoogleSheets = signedInFn({
  method: 'POST',
  description: 'Archives every table into the same Google Sheet tabs (updating existing rows, adding new ones). Only when the database is almost full are transactions older than 3 months then removed.',
})
  .validator(z.object({ webhookUrl: z.string().optional() }))
  .handler(async () => {
    const [branches, products, customers, suppliers, sales, saleItems, purchases, purchaseItems, expenses, income] = await Promise.all([
      readAll((p) => zite.branches.findAll(p)),
      readAll((p) => zite.products.findAll(p)),
      readAll((p) => zite.customers.findAll(p)),
      readAll((p) => zite.suppliers.findAll(p)),
      readAll((p) => zite.sales.findAll(p)),
      readAll((p) => zite.saleItems.findAll(p)),
      readAll((p) => zite.purchases.findAll(p)),
      readAll((p) => zite.purchaseItems.findAll(p)),
      readAll((p) => zite.otherExpenses.findAll(p)),
      readAll((p) => zite.otherIncome.findAll(p)),
    ]);
    const outletName = new Map(branches.map(b => [b.id, b.branchName || '']));
    const outletOf = (r: any) => {
      const ids = Array.isArray(r.branch) ? r.branch : r.branch ? [r.branch] : [];
      return ids.map((id: string) => outletName.get(id) || id).join(', ');
    };
    const withOutlet = (rows: any[]) => rows.map(r => ({ Outlet: outletOf(r), ...r }));

    const tables: Record<string, any[]> = {
      Products: products, Customers: customers, Suppliers: suppliers,
      Sales: sales, 'Sale Items': saleItems, Purchases: purchases, 'Purchase Items': purchaseItems,
      Expenses: expenses, 'Other Income': income, Outlets: branches,
    };

    // Merge into the same tabs every time: rows are matched by record id, so history builds up
    const { accessToken } = await integrations.get('googlesheets');
    const tabs = Object.fromEntries(Object.entries(tables).map(([t, rows]) => [t, withOutlet(rows)]));
    const res = await mergeIntoTabs(accessToken, SHEET_ID, tabs, 'id');
    const copied = `Archived to Google Sheets: ${res.added} new and ${res.updated} updated rows (${res.kept} older rows kept).`;

    // Old records stay in the app until the database is almost full.
    const usage = await getDatabaseUsage();
    if (!usage.almostFull) return { success: true, message: `${copied} Nothing was removed: the database is ${usage.percent}% full.` };

    // Remove transactions older than 3 months: they are now safely in the sheet
    const cutoff = Date.now() - RETENTION_DAYS * 86400000;
    const old = (d?: string | null) => !!d && new Date(d).getTime() < cutoff;
    const linkedTo = (ids: Set<string>, link: any) => { const id = Array.isArray(link) ? link[0] : link; return !!id && ids.has(id); };
    const oldSales = sales.filter(s => old(s.saleDate));
    const oldSaleIds = new Set(oldSales.map(s => s.id));
    const oldPurchases = purchases.filter(p => old(p.purchaseDate));
    const oldPurchaseIds = new Set(oldPurchases.map(p => p.id));
    const oldExpenses = expenses.filter(e => old(e.expenseDate));
    const oldIncome = income.filter(i => old(i.incomeDate));
    await removeAll(saleItems.filter(i => linkedTo(oldSaleIds, i.sale)), id => zite.saleItems.delete({ id }));
    await removeAll(oldSales, id => zite.sales.delete({ id }));
    await removeAll(purchaseItems.filter(i => linkedTo(oldPurchaseIds, i.purchase)), id => zite.purchaseItems.delete({ id }));
    await removeAll(oldPurchases, id => zite.purchases.delete({ id }));
    await removeAll(oldExpenses, id => zite.otherExpenses.delete({ id }));
    await removeAll(oldIncome, id => zite.otherIncome.delete({ id }));

    const removed = oldSales.length + oldPurchases.length + oldExpenses.length + oldIncome.length;
    return {
      success: true,
      message: `${copied} The database was ${usage.percent}% full, so ${removed} transactions older than 3 months were removed from the app.`,
    };
  });
