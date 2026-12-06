import { z } from 'zod/v3';
import { signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { num, getInventoryRow, setStock } from '../lib/server';

export const logSpoilage = signedInFn({
  method: 'POST',
  description: 'Logs spoiled produce, deducting stock at cost',
})
  .validator(z.object({
    productId: z.string(),
    quantity: z.number().positive(),
    reason: z.enum(['Spoilage', 'Transit Damage', 'Over-ripe']),
    date: z.string(),
  }))
  .handler(async ({ data: input, context }) => {
    const row = await getInventoryRow(input.productId);
    const stock = num(row?.currentStock);
    if (input.quantity > stock + 0.0001) {
      throw new ZiteError({ code: 'BAD_REQUEST', message: 'Exceeds stock', userFacingMessage: `Only ${stock} in stock — can't log more than that.` });
    }
    const lostValue = Math.round(input.quantity * num(row?.costPricePerBaseUnit) * 100) / 100;
    await zite.spoilageLog.create({
      record: {
        date: input.date,
        product: input.productId,
        quantityLost: input.quantity,
        reason: input.reason,
        lostValue,
        loggedBy: context.user.id,
      },
    });
    await setStock(input.productId, stock - input.quantity);
    return { lostValue };
  });
