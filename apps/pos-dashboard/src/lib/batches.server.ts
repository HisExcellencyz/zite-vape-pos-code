import { zite } from 'zitejs/db';
import { ZiteError } from 'zitejs/start';
import { ensureInventory, num, setStock } from './server';
import { planTake, stockValue } from './batchMath';

export const fail = (msg: string) => new ZiteError({ code: 'BAD_REQUEST', message: msg, userFacingMessage: msg });
export const r2 = (n: number) => Math.round(n * 100) / 100;
export const r3 = (n: number) => Math.round(n * 1000) / 1000;
export const r4 = (n: number) => Math.round(n * 10000) / 10000;

/** A product's in-stock batches, oldest first. */
export async function openBatches(productId: string) {
  const { records } = await zite.stockBatches.findAll({ filters: { batchProduct: productId, status: 'In Stock' }, limit: 2000 });
  return records
    .map((b) => ({ id: b.id, batchNumber: num(b.batchNumber), remaining: num(b.quantityRemaining), cost: num(b.costPerBaseUnit), arrivedAt: b.arrivedAt ?? '' }))
    .sort((a, b) => a.arrivedAt.localeCompare(b.arrivedAt) || a.batchNumber - b.batchNumber);
}

export async function setRemaining(batchId: string, remaining: number) {
  const left = r3(remaining);
  await zite.stockBatches.update({ id: batchId, record: { quantityRemaining: left, status: left > 0 ? 'In Stock' : 'Finished' } });
}

/** Rewrites the product's stock total and average cost from its batches. */
export async function refreshStock(productId: string) {
  const batches = await openBatches(productId);
  const stock = r3(batches.reduce((a, b) => a + b.remaining, 0));
  await setStock(productId, stock, stock > 0 ? stockValue(batches) / stock : undefined);
  return stock;
}

/** Puts stock straight into a new batch (opening stock, or extra stock found in a count). */
export async function addBatch(o: { productId: string; quantity: number; cost: number; supplierName: string; unitName: string }) {
  await ensureInventory(o.productId);
  await zite.stockBatches.create({
    record: {
      batchProduct: o.productId, status: 'In Stock', unitName: o.unitName, unitSize: 1,
      quantityOrdered: r3(o.quantity), quantityArrived: r3(o.quantity), quantityRemaining: r3(o.quantity),
      costPerBaseUnit: r4(o.cost), arrivedAt: new Date().toISOString(), supplierName: o.supplierName,
    },
  });
  return refreshStock(o.productId);
}

/** Works out what a quantity costs without changing anything. Throws when there isn't enough. */
export async function planStock(productId: string, quantity: number, name = 'stock', baseUnit = '') {
  const batches = await openBatches(productId);
  const plan = planTake(batches, quantity);
  if (plan.short) {
    const have = r3(batches.reduce((a, b) => a + b.remaining, 0));
    throw fail(`Not enough ${name}: need ${r3(quantity)} ${baseUnit}, have ${have}.`);
  }
  return { productId, ...plan };
}

export async function applyPlan(plan: { productId: string; changes: { id: string; remaining: number }[] }) {
  for (const c of plan.changes) await setRemaining(c.id, c.remaining);
  await refreshStock(plan.productId);
}

/** Saves the selling price of a unit of measurement as a sell unit, renaming it when the unit was renamed. */
export async function syncSellUnit(productId: string, u: { name: string; oldName?: string; size: number; price?: number }) {
  const { records } = await zite.produceUnits.findAll({ filters: { product: productId }, limit: 200 });
  const same = (a?: string, b?: string) => !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();
  const match = records.find((r) => same(r.unitName, u.name)) ?? records.find((r) => same(r.unitName, u.oldName));
  const record = { unitName: u.name, baseMultiplier: u.size, ...(u.price !== undefined ? { sellingPrice: u.price } : {}) };
  if (match) await zite.produceUnits.update({ id: match.id, record });
  else if (u.price !== undefined) await zite.produceUnits.create({ record: { ...record, product: productId } });
}
