import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { assertFruit } from '../lib/fruitAccess.server';
import { fail, r2 } from '../lib/batches.server';
import { addPayment, balanceOf, billRow, paymentsOf } from '../lib/supplierBills.server';
import { kes } from '../lib/format';
import { num } from '../lib/server';

const allBills = async () => (await zite.producePurchases.findAll({ limit: 2000, sort: [{ field: 'purchaseDate', direction: 'desc' }] })).records.filter((p) => p.supplierId);

export const getSuppliers = signedInFn({ method: 'GET', description: 'Lists suppliers with their bills, payments and what is still owed' })
  .handler(async ({ context }) => {
    await assertFruit(context.user.id, 'suppliers', 'view');
    const [{ records }, bills, users] = await Promise.all([zite.produceSuppliers.findAll({ limit: 2000 }), allBills(), zite.auth.findAllUsers({ limit: 200 })]);
    const nameOf = new Map(users.records.map((u) => [u.id, u.name || u.email]));
    const rows = bills.map((p) => billRow(p, nameOf));
    return {
      suppliers: records.map((s) => {
        const mine = rows.filter((b) => b.supplierId === s.id);
        return {
          id: s.id, supplierName: s.supplierName ?? '', phone: s.phone ?? '', notes: s.notes ?? '', bills: mine,
          billed: r2(mine.reduce((a, b) => a + b.amount, 0)), paid: r2(mine.reduce((a, b) => a + b.paid, 0)), owed: r2(mine.reduce((a, b) => a + b.balance, 0)),
          unpaid: mine.filter((b) => b.balance > 0).length, lastBill: mine[0]?.date ?? '',
        };
      }),
    };
  });
export type SupplierRow = Awaited<ReturnType<typeof getSuppliers>>['suppliers'][0];
export type BillRow = SupplierRow['bills'][0];

export const getSupplierNames = signedInFn({ method: 'GET', description: 'Supplier names to pick from when buying stock' })
  .handler(async ({ context }) => {
    await assertFruit(context.user.id, 'purchases', 'view');
    const [a, b] = await Promise.all([zite.produceSuppliers.findAll({ limit: 2000 }), zite.producePurchases.findAll({ limit: 300, sort: [{ field: 'purchaseDate', direction: 'desc' }] })]);
    const names = new Map<string, string>();
    for (const x of [...a.records, ...b.records.filter((p) => !p.supplierId)]) { const n = (x.supplierName ?? '').trim(); if (n && !names.has(n.toLowerCase())) names.set(n.toLowerCase(), n); }
    return { names: [...names.values()].sort((x, y) => x.localeCompare(y)) };
  });

export const saveSupplier = signedInFn({ method: 'POST', description: 'Adds a supplier or changes their details' })
  .validator(z.object({ id: z.string().optional(), supplierName: z.string().trim().min(1, 'Enter a name').max(200), phone: z.string().trim().max(50), notes: z.string().trim().max(1000) }))
  .handler(async ({ data, context }) => {
    await assertFruit(context.user.id, 'suppliers', data.id ? 'edit' : 'create');
    const { id, ...record } = data;
    const { records } = await zite.produceSuppliers.findAll({ limit: 2000 });
    if (records.some((s) => s.id !== id && (s.supplierName ?? '').trim().toLowerCase() === record.supplierName.toLowerCase())) throw fail('This supplier is already on the list.');
    if (!id) return { id: (await zite.produceSuppliers.create({ record })).id };
    await zite.produceSuppliers.update({ id, record });
    return { id };
  });

export const deleteSupplier = signedInFn({ method: 'POST', description: 'Removes a supplier who is owed nothing. Past purchases stay.' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    await assertFruit(context.user.id, 'suppliers', 'delete');
    const open = (await allBills()).filter((p) => p.supplierId === data.id && (balanceOf(p) !== 0 || ['Awaiting Arrival', 'Partly Arrived'].includes(p.status ?? '')));
    if (open.length) throw fail('This supplier still has open bills or orders. Settle them first.');
    await zite.produceSuppliers.delete({ id: data.id });
    return { ok: true };
  });

export const addBill = signedInFn({ method: 'POST', description: 'Adds a bill that did not come from a purchase order' })
  .validator(z.object({ supplierId: z.string(), amount: z.number().positive(), notes: z.string().trim().max(1000) }))
  .handler(async ({ data, context }) => {
    await assertFruit(context.user.id, 'suppliers', 'create');
    const s = await zite.produceSuppliers.findOne({ id: data.supplierId });
    if (!s) throw fail('This supplier no longer exists.');
    const now = new Date().toISOString(), amount = r2(data.amount);
    const p = await zite.producePurchases.create({
      record: { purchaseDate: now, supplierName: s.supplierName ?? '', supplierId: s.id, notes: data.notes, status: 'Arrived', totalCost: amount, billAmount: amount, amountPaid: 0, billOnly: true, createdByUser: context.user.id },
    });
    return { id: p.id };
  });

export const deleteBill = signedInFn({ method: 'POST', description: 'Deletes a bill added by hand that has no payments' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    await assertFruit(context.user.id, 'suppliers', 'delete');
    const p = await zite.producePurchases.findOne({ id: data.id });
    if (!p?.billOnly) throw fail('This bill belongs to a purchase order. Cancel the order instead.');
    if (num(p.amountPaid)) throw fail('This bill has payments. Undo them first.');
    await zite.producePurchases.delete({ id: p.id });
    return { ok: true };
  });

export const paySupplier = signedInFn({ method: 'POST', description: 'Records a payment to a supplier: on one bill, or on their oldest bills first' })
  .validator(z.object({ supplierId: z.string(), billId: z.string().optional(), amount: z.number().positive(), method: z.enum(['Cash', 'Mobile Payment', 'Bank Transfer']) }))
  .handler(async ({ data, context }) => {
    await assertFruit(context.user.id, 'suppliers', 'edit');
    const all = (await allBills()).filter((p) => p.supplierId === data.supplierId);
    const bills = (data.billId ? all.filter((p) => p.id === data.billId) : all.reverse()).filter((p) => balanceOf(p) > 0);
    const owed = r2(data.billId ? bills.reduce((a, p) => a + balanceOf(p), 0) : all.reduce((a, p) => a + balanceOf(p), 0));
    let left = r2(data.amount);
    if (left > owed) throw fail(owed > 0 ? `Only ${kes(owed)} is owed.` : 'Nothing is owed here.');
    for (const p of bills) {
      if (left <= 0) break;
      const part = Math.min(left, balanceOf(p));
      await addPayment(p, part, data.method, context.user.id);
      left = r2(left - part);
    }
    return { owed: r2(owed - data.amount) };
  });

export const undoPayment = signedInFn({ method: 'POST', description: 'Takes back the last payment on a bill' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    await assertFruit(context.user.id, 'suppliers', 'delete');
    const p = await zite.producePurchases.findOne({ id: data.id });
    const list = p ? paymentsOf(p) : [], last = list.pop();
    if (!p || !last) throw fail('This bill has no payments.');
    await zite.producePurchases.update({ id: p.id, record: { amountPaid: r2(num(p.amountPaid) - last.amount), paymentsJson: JSON.stringify(list) } });
    return { ok: true };
  });
