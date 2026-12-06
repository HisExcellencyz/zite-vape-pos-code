import { zite } from 'zitejs/db';

export const one = (v: string | string[] | undefined | null): string | undefined =>
  Array.isArray(v) ? v[0] : v || undefined;

export const num = (v: unknown) => Number(v ?? 0) || 0;

export async function getInventoryRow(productId: string) {
  const { records } = await zite.produceInventory.findAll({ filters: { product: productId }, limit: 1 });
  return records[0];
}

export async function ensureInventory(productId: string) {
  const row = await getInventoryRow(productId);
  if (row) return row;
  return zite.produceInventory.create({
    record: { product: productId, currentStock: 0, costPricePerBaseUnit: 0, lowStockWarning: true },
  });
}

/** Writes new stock (and optionally cost) and refreshes the low-stock flag. */
export async function setStock(productId: string, newStock: number, newCost?: number) {
  const inv = await ensureInventory(productId);
  const product = await zite.produceProducts.findOne({ id: productId });
  const threshold = num(product?.reorderThreshold);
  await zite.produceInventory.update({
    id: inv.id,
    record: {
      currentStock: Math.round(newStock * 1000) / 1000,
      ...(newCost !== undefined ? { costPricePerBaseUnit: Math.round(newCost * 100) / 100 } : {}),
      lowStockWarning: newStock <= threshold,
    },
  });
}

/** Recomputes the oldest unpaid credit sale date (FIFO repayment) for a customer. */
export async function refreshDebtSince(customerId: string, outstanding: number) {
  if (outstanding <= 0.0001) {
    await zite.produceCustomers.update({ id: customerId, record: { debtSince: null } });
    return;
  }
  const sales = await zite.sql({
    query: `SELECT s."saleDate" AS d, s."totalAmount" AS t
      FROM "ProduceSales" s
      JOIN "ProduceCustomersProduceSales" l ON l."produceSalesId" = s.id
      WHERE l."produceCustomersId" = $1 AND s."paymentMethod" = 'Store Credit'
      ORDER BY s."saleDate" ASC`,
    params: [customerId],
  });
  const totalCredit = sales.rows.reduce((a, r) => a + num(r.t), 0);
  let paid = totalCredit - outstanding; // amount already cleared, oldest first
  let since: string | null = null;
  for (const r of sales.rows) {
    const t = num(r.t);
    if (paid >= t - 0.0001) { paid -= t; continue; }
    since = String(r.d).slice(0, 10);
    break;
  }
  await zite.produceCustomers.update({
    id: customerId,
    record: { debtSince: since ?? new Date().toISOString().slice(0, 10) },
  });
}

export function agingBucket(debtSince: string | undefined | null, outstanding: number) {
  if (!debtSince || outstanding <= 0) return null;
  const days = Math.floor((Date.now() - new Date(debtSince).getTime()) / 86400000);
  if (days <= 7) return '0-7';
  if (days <= 15) return '8-15';
  if (days <= 29) return '16-29';
  return '30+';
}
