import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { integrations } from 'zitejs/integrations';
import { mergeIntoTabs } from '../lib/sheetArchive';
import { one } from '../lib/server';

const SHEET_ID = '17-25lnkeHR2cAP35foay00fbQ_GDDGIVT1WjwEG0tJ4';
const RETENTION_DAYS = 90;

export const archiveToSheets = signedInFn({
  method: 'POST',
  description: 'Archives all Sayari Matunda tables into a Google Sheet, then removes transactions older than 3 months',
})
  .validator(z.object({}))
  .handler(async () => {
    const [products, units, inventory, receipts, customers, sales, items, payments, spoilage] = await Promise.all([
      zite.produceProducts.findAll({ limit: 2000 }),
      zite.produceUnits.findAll({ limit: 2000 }),
      zite.produceInventory.findAll({ limit: 2000 }),
      zite.stockReceipts.findAll({ limit: 2000 }),
      zite.produceCustomers.findAll({ limit: 2000 }),
      zite.produceSales.findAll({ limit: 2000 }),
      zite.produceSaleItems.findAll({ limit: 2000 }),
      zite.debtPayments.findAll({ limit: 2000 }),
      zite.spoilageLog.findAll({ limit: 2000 }),
    ]);
    const tabs: Record<string, Record<string, unknown>[]> = {
      Products: products.records, 'Sell Units': units.records, Inventory: inventory.records,
      'Stock Receipts': receipts.records, Customers: customers.records, Sales: sales.records,
      'Sale Items': items.records, 'Debt Payments': payments.records, Spoilage: spoilage.records,
    };
    const { accessToken } = await integrations.get('googlesheets');
    const res = await mergeIntoTabs(accessToken, SHEET_ID, tabs, 'id');

    const cutoff = Date.now() - RETENTION_DAYS * 86400000;
    const old = (d?: string | null) => !!d && new Date(d).getTime() < cutoff;
    const oldSales = sales.records.filter((s) => old(s.saleDate));
    const oldIds = new Set(oldSales.map((s) => s.id));
    const oldItems = items.records.filter((i) => oldIds.has(one(i.sale) ?? ''));
    const oldReceipts = receipts.records.filter((r) => old(r.receivedAt));
    const oldPayments = payments.records.filter((p) => old(p.paidAt));
    const oldSpoilage = spoilage.records.filter((s) => old(s.date));
    for (const r of oldItems) await zite.produceSaleItems.delete({ id: r.id });
    for (const r of oldSales) await zite.produceSales.delete({ id: r.id });
    for (const r of oldReceipts) await zite.stockReceipts.delete({ id: r.id });
    for (const r of oldPayments) await zite.debtPayments.delete({ id: r.id });
    for (const r of oldSpoilage) await zite.spoilageLog.delete({ id: r.id });
    const removed = oldSales.length + oldReceipts.length + oldPayments.length + oldSpoilage.length;
    return {
      url: res.url,
      message: `Archived to Google Sheets: ${res.added} new and ${res.updated} updated rows. Removed ${removed} records older than 3 months from the app.`,
    };
  });
