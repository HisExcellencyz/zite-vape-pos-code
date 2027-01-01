import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { integrations } from 'zitejs/integrations';
import { mergeIntoTabs } from '../lib/sheetArchive';
import { one } from '../lib/server';
import { getDatabaseUsage, readAll, removeAll } from '../lib/dbUsage.server';
import { balanceOf } from '../lib/supplierBills.server';
import type { CountLine } from './stockTake.functions';

const SHEET_ID = '17-25lnkeHR2cAP35foay00fbQ_GDDGIVT1WjwEG0tJ4';
const RETENTION_DAYS = 90;

export const archiveToSheets = signedInFn({
  method: 'POST',
  description: 'Copies all Sayari Matunda tables into a Google Sheet. Only when the database is almost full are records older than 3 months then removed.',
})
  .validator(z.object({}))
  .handler(async () => {
    const [products, units, inventory, receipts, customers, sales, items, payments, spoilage, purchases, batches, takes, days, suppliers] = await Promise.all([
      readAll((p) => zite.produceProducts.findAll(p)),
      readAll((p) => zite.produceUnits.findAll(p)),
      readAll((p) => zite.produceInventory.findAll(p)),
      readAll((p) => zite.stockReceipts.findAll(p)),
      readAll((p) => zite.produceCustomers.findAll(p)),
      readAll((p) => zite.produceSales.findAll(p)),
      readAll((p) => zite.produceSaleItems.findAll(p)),
      readAll((p) => zite.debtPayments.findAll(p)),
      readAll((p) => zite.spoilageLog.findAll(p)),
      readAll((p) => zite.producePurchases.findAll(p)),
      readAll((p) => zite.stockBatches.findAll(p)),
      readAll((p) => zite.stockTakes.findAll(p)),
      readAll((p) => zite.dailyRecords.findAll(p)),
      readAll((p) => zite.produceSuppliers.findAll(p)),
    ]);
    // One row per counted batch: a whole count can be too long for one spreadsheet cell.
    const counts = takes.flatMap((t) => {
      let lines: CountLine[] = [];
      try { lines = JSON.parse(t.countsJson || '[]'); } catch {}
      return lines.map((l, i) => ({ id: `${t.id}-${i + 1}`, stockTakeNumber: t.stockTakeNumber, countedAt: t.countedAt, ...l }));
    });
    const tabs: Record<string, Record<string, unknown>[]> = {
      Products: products, 'Sell Units': units, Inventory: inventory, 'Stock Receipts': receipts, Customers: customers, Sales: sales,
      'Sale Items': items, 'Debt Payments': payments, Spoilage: spoilage, Purchases: purchases, 'Stock Batches': batches,
      'Stock Takes': takes.map(({ countsJson, ...t }) => t), 'Stock Take Counts': counts, 'Daily Records': days, Suppliers: suppliers,
    };
    const { accessToken } = await integrations.get('googlesheets');
    const res = await mergeIntoTabs(accessToken, SHEET_ID, tabs, 'id');
    const copied = `Archived to Google Sheets: ${res.added} new and ${res.updated} updated rows.`;

    // Old records stay in the app until the database is almost full.
    const usage = await getDatabaseUsage();
    if (!usage.almostFull) return { url: res.url, message: `${copied} Nothing was removed: the database is ${usage.percent}% full.` };

    const cutoff = Date.now() - RETENTION_DAYS * 86400000;
    const old = (d?: string | null) => !!d && new Date(d).getTime() < cutoff;
    const oldSales = sales.filter((s) => old(s.saleDate));
    const oldIds = new Set(oldSales.map((s) => s.id));
    const oldItems = items.filter((i) => oldIds.has(one(i.sale) ?? ''));
    // Purchases go only once none of their stock is left or still expected, and their bill is settled.
    const live = new Set(batches.filter((b) => b.status === 'In Stock' || b.status === 'Ordered').map((b) => one(b.batchPurchase)));
    const oldPurchases = purchases.filter((p) => old(p.purchaseDate) && !live.has(p.id) && balanceOf(p) === 0);
    const oldPurchaseIds = new Set(oldPurchases.map((p) => p.id));
    const oldBatches = batches.filter((b) => (one(b.batchPurchase) ? oldPurchaseIds.has(one(b.batchPurchase)!) : b.status === 'Finished' && old(b.arrivedAt)));
    const oldReceipts = receipts.filter((r) => old(r.receivedAt));
    const oldPayments = payments.filter((p) => old(p.paidAt));
    const oldSpoilage = spoilage.filter((s) => old(s.date));
    const oldTakes = takes.filter((t) => old(t.countedAt));
    const oldDays = days.filter((d) => old(d.day));
    await removeAll(oldItems, (id) => zite.produceSaleItems.delete({ id }));
    await removeAll(oldSales, (id) => zite.produceSales.delete({ id }));
    await removeAll(oldBatches, (id) => zite.stockBatches.delete({ id }));
    await removeAll(oldPurchases, (id) => zite.producePurchases.delete({ id }));
    await removeAll(oldReceipts, (id) => zite.stockReceipts.delete({ id }));
    await removeAll(oldPayments, (id) => zite.debtPayments.delete({ id }));
    await removeAll(oldSpoilage, (id) => zite.spoilageLog.delete({ id }));
    await removeAll(oldTakes, (id) => zite.stockTakes.delete({ id }));
    await removeAll(oldDays, (id) => zite.dailyRecords.delete({ id }));
    const removed = [oldItems, oldSales, oldBatches, oldPurchases, oldReceipts, oldPayments, oldSpoilage, oldTakes, oldDays].reduce((a, r) => a + r.length, 0);
    return { url: res.url, message: `${copied} The database was ${usage.percent}% full, so ${removed} records older than 3 months were removed from the app.` };
  });
