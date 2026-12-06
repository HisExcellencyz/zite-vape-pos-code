import { z } from 'zod/v3';
import { signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { one, num, getInventoryRow, setStock } from '../lib/server';
import { assertFruit } from '../lib/fruitAccess.server';

const fail = (msg: string) => new ZiteError({ code: 'BAD_REQUEST', message: msg, userFacingMessage: msg });

export const completeSale = signedInFn({
  method: 'POST',
  description: 'Completes a sale, deducting base-unit stock and enforcing credit limits',
})
  .validator(z.object({
    customerId: z.string().optional(),
    paymentMethod: z.enum(['Cash', 'Mobile Payment', 'Store Credit']),
    items: z.array(z.object({ unitId: z.string(), quantity: z.number().positive() })).min(1),
    delivery: z.object({
      riderType: z.enum(['3PL', 'Own']),
      riderName: z.string().trim().min(1),
      deliveryFee: z.number().min(0),
      riderCharge: z.number().min(0),
      commission: z.number().min(0),
    }).optional(),
  }))
  .handler(async ({ data: input, context }) => {
    await assertFruit(context.user.id, 'pos', 'create');
    if (input.delivery) await assertFruit(context.user.id, 'deliveries', 'create');
    // 1. Resolve units and compute lines
    const lines: { unit: { id: string; unitName?: string }; productId: string; quantity: number; base: number; price: number }[] = [];
    const need = new Map<string, number>();
    for (const it of input.items) {
      const u = await zite.produceUnits.findOne({ id: it.unitId });
      const productId = one(u?.product);
      if (!u || !productId) throw fail('A unit in the cart no longer exists.');
      const base = num(u.baseMultiplier) * it.quantity;
      need.set(productId, (need.get(productId) ?? 0) + base);
      lines.push({ unit: u, productId, quantity: it.quantity, base, price: num(u.sellingPrice) });
    }

    // 2. Validate stock
    const inv = new Map<string, { stock: number; cost: number; name: string }>();
    for (const [pid, qty] of need) {
      const [row, p] = await Promise.all([getInventoryRow(pid), zite.produceProducts.findOne({ id: pid })]);
      const stock = num(row?.currentStock);
      if (qty > stock + 0.0001) throw fail(`Not enough ${p?.productName ?? 'stock'}: need ${qty} ${p?.baseUnit ?? ''}, have ${stock}.`);
      inv.set(pid, { stock, cost: num(row?.costPricePerBaseUnit), name: p?.productName ?? '' });
    }

    const total = Math.round(lines.reduce((a, l) => a + l.price * l.quantity, 0) * 100) / 100;
    const cogs = Math.round(lines.reduce((a, l) => a + l.base * inv.get(l.productId)!.cost, 0) * 100) / 100;

    // 3. Credit check
    let customer;
    if (input.customerId) customer = await zite.produceCustomers.findOne({ id: input.customerId });
    if (input.paymentMethod === 'Store Credit') {
      if (!customer) throw fail('Choose a customer for a Store Credit sale.');
      const owed = num(customer.outstandingDebt);
      const limit = num(customer.creditLimit);
      if (owed + total > limit + 0.001) {
        throw fail(`Credit limit exceeded: owes KES ${owed.toLocaleString()} + this sale KES ${total.toLocaleString()} is over the KES ${limit.toLocaleString()} limit.`);
      }
    }

    // 4. Write
    const saleDate = new Date().toISOString();
    const sale = await zite.produceSales.create({
      record: {
        saleDate,
        customer: input.customerId ?? null,
        paymentMethod: input.paymentMethod,
        totalAmount: total,
        costOfGoods: cogs,
        cashier: context.user.id,
        ...(input.delivery ? {
          riderType: input.delivery.riderType,
          riderName: input.delivery.riderName,
          deliveryFee: input.delivery.deliveryFee,
          riderCharge: input.delivery.riderCharge,
          commission: input.delivery.commission,
        } : {}),
      },
    });
    await zite.produceSaleItems.bulkCreate({
      records: lines.map((l) => ({
        sale: sale.id,
        product: l.productId,
        unit: l.unit.id,
        unitName: l.unit.unitName ?? '',
        quantity: l.quantity,
        unitPrice: l.price,
        baseQuantity: Math.round(l.base * 1000) / 1000,
        lineTotal: Math.round(l.price * l.quantity * 100) / 100,
        lineCost: Math.round(l.base * inv.get(l.productId)!.cost * 100) / 100,
      })),
    });
    for (const [pid, qty] of need) await setStock(pid, inv.get(pid)!.stock - qty);

    if (input.paymentMethod === 'Store Credit' && customer) {
      const owed = num(customer.outstandingDebt);
      await zite.produceCustomers.update({
        id: customer.id,
        record: {
          outstandingDebt: Math.round((owed + total) * 100) / 100,
          ...(owed <= 0.0001 || !customer.debtSince ? { debtSince: saleDate.slice(0, 10) } : {}),
        },
      });
    }
    return { saleId: sale.id, receiptNumber: num(sale.receiptNumber), total, saleDate };
  });
