import { z } from 'zod/v3';
import { signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { assertFruit } from '../lib/fruitAccess.server';
import { fail, r2, r3, r4, refreshStock } from '../lib/batches.server';
import { ensureInventory, num, one } from '../lib/server';
import { balanceOf, supplierNamed, syncBill } from '../lib/supplierBills.server';
import { productUnits } from '../lib/units';

export const getPurchases = signedInFn({ method: 'GET', description: 'Lists purchases with their items, who made them and what has arrived' })
  .handler(async ({ context }) => {
    await assertFruit(context.user.id, 'purchases', 'view');
    const [purchases, products, users] = await Promise.all([
      zite.producePurchases.findAll({ limit: 200, sort: [{ field: 'purchaseDate', direction: 'desc' }] }),
      zite.produceProducts.findAll({ limit: 2000 }),
      zite.auth.findAllUsers({ limit: 200 }),
    ]);
    // Bills added by hand on the Suppliers page are not orders.
    const orders = purchases.records.filter((p) => !p.billOnly);
    const ids = orders.map((p) => p.id);
    const items = ids.length ? (await zite.stockBatches.findAll({ filters: { batchPurchase: { in: ids } }, limit: 2000 })).records : [];
    const nameOf = new Map(users.records.map((u) => [u.id, u.name || u.email]));
    const productOf = new Map(products.records.map((p) => [p.id, p]));
    return {
      purchases: orders.map((p) => {
        const creator = one(p.createdByUser) ?? '';
        const confirmer = one(p.confirmedBy) ?? '';
        return {
          id: p.id,
          purchaseNumber: num(p.purchaseNumber),
          date: p.purchaseDate ?? '',
          supplierName: p.supplierName ?? '',
          status: p.status ?? 'Awaiting Arrival',
          totalCost: num(p.totalCost),
          courierFee: num(p.courierFee),
          courierPaidApart: p.courierPaidApart === true,
          billed: !!p.supplierId, billAmount: num(p.billAmount), amountPaid: num(p.amountPaid), balance: balanceOf(p),
          notes: p.notes ?? '',
          createdBy: nameOf.get(creator) ?? 'Unknown',
          mine: creator === context.user.id,
          confirmedBy: confirmer ? nameOf.get(confirmer) ?? 'Unknown' : '',
          confirmedAt: p.confirmedAt ?? '',
          items: items.filter((i) => one(i.batchPurchase) === p.id).map((i) => {
            const product = productOf.get(one(i.batchProduct) ?? '');
            const size = num(i.unitSize) || 1;
            return {
              id: i.id,
              batchNumber: num(i.batchNumber),
              productName: product?.productName ?? 'Deleted product',
              baseUnit: product?.baseUnit ?? '',
              unitName: i.unitName ?? '',
              unitSize: size,
              ordered: r3(num(i.quantityOrdered) / size),
              arrived: r3(num(i.quantityArrived) / size),
              remaining: num(i.quantityRemaining),
              unitCost: r2(num(i.costPerBaseUnit) * size),
              status: i.status ?? 'Ordered',
            };
          }).sort((a, b) => a.batchNumber - b.batchNumber),
        };
      }),
    };
  });
export type PurchaseRow = Awaited<ReturnType<typeof getPurchases>>['purchases'][0];

const purchaseInput = z.object({
  supplierName: z.string().trim().min(1, 'Name the supplier').max(200),
  notes: z.string().trim().max(1000),
  courierFee: z.number().min(0).default(0),
  /** The courier is paid by themselves, so the fee is not on the supplier's bill. */
  courierPaidApart: z.boolean().default(false),
  /** How the supplier was paid on the spot. Left out = the bill waits. */
  paidBy: z.enum(['Cash', 'Mobile Payment', 'Bank Transfer']).optional(),
  items: z.array(z.object({
    productId: z.string(),
    level: z.enum(['primary', 'secondary', 'tertiary']),
    quantity: z.number().positive(),
    unitCost: z.number().min(0),
  })).min(1).max(100),
});

/** The money side of a new purchase: its total with the courier fee, and the supplier's bill. */
async function moneyOf(data: z.infer<typeof purchaseInput>, lines: { quantity: number; unitCost: number }[], userId: string) {
  const supplier = await supplierNamed(data.supplierName);
  const goods = lines.reduce((a, l) => a + l.quantity * l.unitCost, 0), courierFee = r2(data.courierFee);
  const billAmount = r2(goods + (data.courierPaidApart ? 0 : courierFee));
  const paid = data.paidBy && billAmount > 0 ? [{ at: new Date().toISOString(), amount: billAmount, method: data.paidBy, by: userId }] : [];
  return {
    supplierName: supplier.supplierName ?? data.supplierName, supplierId: supplier.id, courierFee, courierPaidApart: data.courierPaidApart && courierFee > 0,
    totalCost: r2(goods + courierFee), billAmount, amountPaid: paid.length ? billAmount : 0, paymentsJson: JSON.stringify(paid),
  };
}

/** Turns the chosen units into each product's current unit names and sizes. */
async function readLines(items: z.infer<typeof purchaseInput>['items']) {
  const lines: { productId: string; unitName: string; size: number; quantity: number; unitCost: number }[] = [];
  for (const it of items) {
    const p = await zite.produceProducts.findOne({ id: it.productId });
    if (!p) throw fail('One of the products no longer exists.');
    const unit = productUnits(p).find((u) => u.level === it.level);
    if (!unit) throw fail(`${p.productName} no longer has that unit. Pick the unit again.`);
    lines.push({ productId: p.id, unitName: unit.name, size: unit.size, quantity: it.quantity, unitCost: it.unitCost });
  }
  return lines;
}

export const receiveItems = signedInFn({ method: 'POST', description: 'Puts goods that are already here straight into stock, as an order that has arrived' })
  .validator(purchaseInput)
  .handler(async ({ data, context }) => {
    // The same right as confirming an arrival: this also puts stock in.
    await assertFruit(context.user.id, 'purchases', 'edit');
    const lines = await readLines(data.items);
    for (const id of new Set(lines.map((l) => l.productId))) await ensureInventory(id);
    const now = new Date().toISOString();
    const money = await moneyOf(data, lines, context.user.id);
    const purchase = await zite.producePurchases.create({
      record: {
        ...money, purchaseDate: now, notes: data.notes, status: 'Arrived', confirmedAt: now, confirmedBy: context.user.id, createdByUser: context.user.id,
      },
    });
    await zite.stockBatches.bulkCreate({
      records: lines.map((l) => {
        const quantity = r3(l.quantity * l.size);
        return {
          batchProduct: l.productId, batchPurchase: purchase.id, status: 'In Stock' as const, unitName: l.unitName, unitSize: l.size,
          quantityOrdered: quantity, quantityArrived: quantity, quantityRemaining: quantity, arrivedAt: now,
          costPerBaseUnit: r4(l.unitCost / l.size), supplierName: money.supplierName,
        };
      }),
    });
    await zite.stockReceipts.bulkCreate({
      records: lines.map((l) => ({
        receivedAt: now, product: l.productId, quantityReceived: r3(l.quantity * l.size), totalCost: r2(l.quantity * l.unitCost), supplierName: money.supplierName, receivedBy: context.user.id,
      })),
    });
    for (const id of new Set(lines.map((l) => l.productId))) await refreshStock(id);
    return { id: purchase.id, purchaseNumber: num(purchase.purchaseNumber) };
  });

export const createPurchase = signedInFn({ method: 'POST', description: 'Records a purchase whose items wait for another team member to confirm their arrival' })
  .validator(purchaseInput)
  .handler(async ({ data, context }) => {
    await assertFruit(context.user.id, 'purchases', 'create');
    const lines = await readLines(data.items);
    const money = await moneyOf(data, lines, context.user.id);
    const purchase = await zite.producePurchases.create({
      record: {
        ...money, purchaseDate: new Date().toISOString(), notes: data.notes, status: 'Awaiting Arrival', createdByUser: context.user.id,
      },
    });
    await zite.stockBatches.bulkCreate({
      records: lines.map((l) => ({
        batchProduct: l.productId, batchPurchase: purchase.id, status: 'Ordered', unitName: l.unitName, unitSize: l.size,
        quantityOrdered: r3(l.quantity * l.size), quantityArrived: 0, quantityRemaining: 0,
        costPerBaseUnit: r4(l.unitCost / l.size), supplierName: money.supplierName,
      })),
    });
    return { id: purchase.id, purchaseNumber: num(purchase.purchaseNumber) };
  });

export const confirmArrival = signedInFn({ method: 'POST', description: 'Confirms which items of a purchase arrived and puts them into stock as batches. Not open to the person who made the purchase.' })
  .validator(z.object({
    purchaseId: z.string(),
    // Items left out of the list keep waiting. A quantity of 0 means the item did not arrive.
    items: z.array(z.object({ batchId: z.string(), quantity: z.number().min(0) })).min(1).max(100),
  }))
  .handler(async ({ data, context }) => {
    await assertFruit(context.user.id, 'purchases', 'edit');
    const purchase = await zite.producePurchases.findOne({ id: data.purchaseId });
    if (!purchase) throw fail('This purchase no longer exists.');
    if (one(purchase.createdByUser) === context.user.id) {
      throw new ZiteError({ code: 'FORBIDDEN', message: 'Own purchase', userFacingMessage: 'Someone else has to confirm the orders you make.' });
    }
    if (!['Awaiting Arrival', 'Partly Arrived'].includes(purchase.status ?? '')) throw fail('This purchase is already closed.');
    const { records: items } = await zite.stockBatches.findAll({ filters: { batchPurchase: data.purchaseId }, limit: 500 });
    const now = new Date().toISOString();
    const touched = new Set<string>();
    const answered = new Map<string, number>();
    for (const line of data.items) {
      const b = items.find((x) => x.id === line.batchId);
      // Skips anything a colleague confirmed first, so stock is never added twice.
      if (!b || b.status !== 'Ordered' || answered.has(b.id)) continue;
      const productId = one(b.batchProduct);
      const quantity = r3(line.quantity * (num(b.unitSize) || 1));
      answered.set(b.id, quantity);
      await zite.stockBatches.update({
        id: b.id,
        record: { status: quantity > 0 ? 'In Stock' : 'Not Arrived', quantityArrived: quantity, quantityRemaining: quantity, arrivedAt: now },
      });
      if (quantity > 0 && productId) {
        touched.add(productId);
        await zite.stockReceipts.create({
          record: { receivedAt: now, product: productId, quantityReceived: quantity, totalCost: r2(quantity * num(b.costPerBaseUnit)), supplierName: purchase.supplierName ?? '', receivedBy: context.user.id },
        });
      }
    }
    if (!answered.size) throw fail('These items were already confirmed. Refresh to see the latest.');
    for (const id of touched) await refreshStock(id);
    const waiting = items.some((b) => b.status === 'Ordered' && !answered.has(b.id));
    const anyArrived = items.some((b) => num(b.quantityArrived) > 0) || [...answered.values()].some((q) => q > 0);
    const status = waiting ? (anyArrived ? 'Partly Arrived' : 'Awaiting Arrival') : anyArrived ? 'Arrived' : 'Cancelled';
    await zite.producePurchases.update({ id: purchase.id, record: { status, confirmedBy: context.user.id, confirmedAt: now } });
    // The bill follows what really arrived.
    await syncBill(purchase.id, true);
    return { status, confirmed: answered.size };
  });

export const cancelPurchase = signedInFn({ method: 'POST', description: 'Cancels the items of a purchase that have not arrived yet' })
  .validator(z.object({ purchaseId: z.string() }))
  .handler(async ({ data, context }) => {
    const access = await assertFruit(context.user.id, 'purchases', 'view');
    const purchase = await zite.producePurchases.findOne({ id: data.purchaseId });
    if (!purchase) throw fail('This purchase no longer exists.');
    if (one(purchase.createdByUser) !== context.user.id && !access.can('purchases', 'delete')) throw fail('Only the person who made this order can cancel it.');
    const { records } = await zite.stockBatches.findAll({ filters: { batchPurchase: data.purchaseId }, limit: 500 });
    for (const b of records) if (b.status === 'Ordered') await zite.stockBatches.update({ id: b.id, record: { status: 'Not Arrived' } });
    await zite.producePurchases.update({ id: purchase.id, record: { status: records.some((b) => num(b.quantityArrived) > 0) ? 'Arrived' : 'Cancelled' } });
    await syncBill(purchase.id);
    return { ok: true };
  });

export const updateBatchCost = signedInFn({ method: 'POST', description: 'Corrects the cost price of one batch. Other batches and past sales keep theirs.' })
  .validator(z.object({ batchId: z.string(), costPerBaseUnit: z.number().min(0) }))
  .handler(async ({ data, context }) => {
    await assertFruit(context.user.id, 'purchases', 'edit');
    const b = await zite.stockBatches.findOne({ id: data.batchId });
    if (!b) throw fail('This batch no longer exists.');
    const cost = r4(data.costPerBaseUnit);
    await zite.stockBatches.update({ id: b.id, record: { costPerBaseUnit: cost } });
    const purchaseId = one(b.batchPurchase);
    if (purchaseId) await syncBill(purchaseId);
    const productId = one(b.batchProduct);
    if (productId && b.status === 'In Stock') await refreshStock(productId);
    return { ok: true };
  });
