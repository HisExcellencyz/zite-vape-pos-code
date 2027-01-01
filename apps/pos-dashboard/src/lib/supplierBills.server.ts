import { zite } from 'zitejs/db';
import { r2 } from './batches.server';
import { num } from './server';

// Every purchase carries its own bill: what the supplier is owed for it, and what has been paid so far.
export type BillPayment = { at: string; amount: number; method: string; by: string };
type Purchase = NonNullable<Awaited<ReturnType<typeof zite.producePurchases.findOne>>>;
type Batch = Awaited<ReturnType<typeof zite.stockBatches.findAll>>['records'][0];

const tidy = (s: string) => s.trim().replace(/\s+/g, ' ');
const same = (s: string) => tidy(s).toLowerCase();

/** The supplier with this name. A new name is added to the list. */
export async function supplierNamed(name: string) {
  const { records } = await zite.produceSuppliers.findAll({ limit: 2000 });
  const found = records.find((s) => same(s.supplierName ?? '') === same(name));
  return found ?? (await zite.produceSuppliers.create({ record: { supplierName: tidy(name), phone: '', notes: '' } }));
}

/** The price of a quantity, at the price per unit it was bought in, so cents don't drift. */
const lineCost = (b: Batch, baseQuantity: number, cost = num(b.costPerBaseUnit)) => {
  const size = num(b.unitSize) || 1;
  return (baseQuantity / size) * r2(cost * size);
};
export const orderedCost = (batches: Batch[]) => r2(batches.reduce((a, b) => a + lineCost(b, num(b.quantityOrdered)), 0));

export const paymentsOf = (p: { paymentsJson?: string }): BillPayment[] => { try { return JSON.parse(p.paymentsJson || '[]'); } catch { return []; } };
export const balanceOf = (p: { billAmount?: number; amountPaid?: number }) => r2(num(p.billAmount) - num(p.amountPaid));

/**
 * Brings a purchase's total and bill up to date: items still on the way count as ordered, the rest as what arrived.
 * Orders made before bills existed get one when they arrive (`start`), if they name a supplier.
 */
export async function syncBill(purchaseId: string, start = false) {
  const p = await zite.producePurchases.findOne({ id: purchaseId });
  if (!p) return;
  const { records } = await zite.stockBatches.findAll({ filters: { batchPurchase: purchaseId }, limit: 500 });
  const courier = num(p.courierFee);
  const record: Record<string, unknown> = { totalCost: r2(orderedCost(records) + courier) };
  let supplierId = p.supplierId ?? '';
  if (!supplierId && start && p.supplierName?.trim()) { supplierId = (await supplierNamed(p.supplierName)).id; record.supplierId = supplierId; }
  if (supplierId) {
    const goods = records.reduce((a, b) => a + lineCost(b, b.status === 'Ordered' ? num(b.quantityOrdered) : num(b.quantityArrived)), 0);
    const nothing = p.status === 'Cancelled';
    record.billAmount = nothing ? 0 : r2(goods + (p.courierPaidApart ? 0 : courier));
  }
  await zite.producePurchases.update({ id: purchaseId, record });
}

export const billRow = (p: Purchase, nameOf: Map<string, string>) => ({
  id: p.id, number: num(p.purchaseNumber), date: p.purchaseDate ?? '', supplierId: p.supplierId ?? '', status: p.status ?? '', notes: p.notes ?? '',
  billOnly: p.billOnly === true, courierFee: p.courierPaidApart ? 0 : num(p.courierFee),
  amount: num(p.billAmount), paid: num(p.amountPaid), balance: balanceOf(p),
  payments: paymentsOf(p).map((x) => ({ ...x, by: nameOf.get(x.by) ?? '' })),
});

export async function addPayment(p: Purchase, amount: number, method: string, by: string) {
  const list = [...paymentsOf(p), { at: new Date().toISOString(), amount: r2(amount), method, by }];
  await zite.producePurchases.update({ id: p.id, record: { amountPaid: r2(num(p.amountPaid) + amount), paymentsJson: JSON.stringify(list) } });
}
