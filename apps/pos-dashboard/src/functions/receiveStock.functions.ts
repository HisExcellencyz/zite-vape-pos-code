import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { ensureInventory, setStock, num } from '../lib/server';

export const receiveStock = signedInFn({
  method: 'POST',
  description: 'Receives a stock delivery and updates weighted average cost',
})
  .validator(z.object({
    productId: z.string(),
    quantity: z.number().positive(),
    totalCost: z.number().min(0),
    supplierName: z.string(),
  }))
  .handler(async ({ data: input, context }) => {
    const inv = await ensureInventory(input.productId);
    const oldStock = Math.max(0, num(inv.currentStock));
    const oldCost = num(inv.costPricePerBaseUnit);
    const newStock = oldStock + input.quantity;
    const newCost = (oldStock * oldCost + input.totalCost) / newStock;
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
    await setStock(input.productId, newStock, newCost);
    return { newStock, newCost };
  });
