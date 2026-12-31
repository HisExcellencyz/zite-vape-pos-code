import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { num } from '../lib/server';
import { addBatch, fail } from '../lib/batches.server';
import { assertFruit } from '../lib/fruitAccess.server';

export const receiveStock = signedInFn({
  method: 'POST',
  description: 'Records the opening stock of a new product as its first batch. Later deliveries go through Purchase Orders or Receive Items.',
})
  .validator(z.object({
    productId: z.string(),
    quantity: z.number().positive(),
    totalCost: z.number().min(0),
    supplierName: z.string(),
  }))
  .handler(async ({ data: input, context }) => {
    await assertFruit(context.user.id, 'inventory', 'create');
    const [product, before] = await Promise.all([
      zite.produceProducts.findOne({ id: input.productId }),
      zite.stockBatches.findAll({ filters: { batchProduct: input.productId }, limit: 1 }),
    ]);
    if (!product) throw fail('This product no longer exists.');
    if (before.records.length) throw fail('This product already has stock history. Add new deliveries in Purchase Orders, or with Receive Items in Stock Check.');
    const newCost = input.totalCost / input.quantity;
    await zite.stockReceipts.create({
      record: {
        receivedAt: new Date().toISOString(),
        product: input.productId,
        quantityReceived: input.quantity,
        totalCost: input.totalCost,
        supplierName: input.supplierName,
        receivedBy: context.user.id,
      },
    });
    const newStock = await addBatch({ productId: input.productId, quantity: input.quantity, cost: newCost, supplierName: input.supplierName, unitName: product.baseUnit ?? 'kg' });
    return { newStock: num(newStock), newCost };
  });
