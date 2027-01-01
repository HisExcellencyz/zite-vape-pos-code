import { zite } from 'zitejs/db';

// Both POS apps share this workspace's database, so they count the same tables and read the same limit.
const TABLES = [
  'BusinessSettings', 'Branches', 'Currencies', 'Categories', 'Products', 'ProductVariations', 'Customers', 'Suppliers', 'ProductSuppliers',
  'SupplierDeposits', 'Sales', 'SaleItems', 'ExpenseCategories', 'Purchases', 'PurchaseItems', 'OtherExpenses', 'OtherIncome', 'Taxes',
  'Commissions', 'SupplierTransactions', 'Roles', 'PurchaseOrders', 'Addresses', 'PettyCash', 'ProduceProducts', 'ProduceUnits',
  'ProduceInventory', 'StockReceipts', 'ProduceCustomers', 'ProduceSales', 'ProduceSaleItems', 'DebtPayments', 'SpoilageLog',
  'ProducePurchases', 'StockBatches', 'StockTakes', 'DailyRecords', 'ProduceSuppliers',
];
/** Records the Zite plan allows (Free 5,000, Pro 100,000, Business 250,000), until someone sets it in Settings. */
const DEFAULT_LIMIT = 5000;
/** The limit covers every workspace on the plan. This is room for the G-Shock Vapes Portal's records. */
const OTHER_WORKSPACES = 100;
/** Old records are only removed once the database is this full. */
const FULL_AT = 0.9;

export async function getDatabaseUsage() {
  const [counts, settings] = await Promise.all([
    zite.sql({ query: `SELECT ${TABLES.map((t) => `(SELECT COUNT(*) FROM "${t}")`).join(' + ')} AS n`, params: [] }),
    zite.businessSettings.findOne({}),
  ]);
  let cfg: { recordLimit?: number } = {};
  try { cfg = settings?.customFields ? JSON.parse(settings.customFields) : {}; } catch {}
  const limit = Number(cfg.recordLimit) > 0 ? Number(cfg.recordLimit) : DEFAULT_LIMIT;
  const used = Number(counts.rows[0]?.n ?? 0) + OTHER_WORKSPACES;
  return { used, limit, percent: Math.round((used / limit) * 1000) / 10, almostFull: used >= limit * FULL_AT };
}

export async function saveRecordLimit(recordLimit: number) {
  const settings = await zite.businessSettings.findOne({});
  if (!settings) throw new Error('Save the business settings first.');
  // Never write over settings that can't be read: they also hold roles and riders.
  const cfg = settings.customFields ? JSON.parse(settings.customFields) : {};
  await zite.businessSettings.update({ id: settings.id, record: { customFields: JSON.stringify({ ...cfg, recordLimit }) } });
}

/** Reads a whole table, 2,000 records at a time. */
export async function readAll<T>(read: (page: { limit: number; offset: number }) => Promise<{ records: T[]; hasMore?: boolean }>): Promise<T[]> {
  const out: T[] = [];
  for (let offset = 0; ; offset += 2000) {
    const { records, hasMore } = await read({ limit: 2000, offset });
    out.push(...records);
    if (!hasMore || !records.length) return out;
  }
}

/** Deletes in small groups so a long clean-up doesn't time out. */
export async function removeAll(rows: { id: string }[], remove: (id: string) => Promise<unknown>) {
  for (let i = 0; i < rows.length; i += 10) await Promise.all(rows.slice(i, i + 10).map((r) => remove(r.id)));
}
