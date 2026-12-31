import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { applyPlan, planStock } from '../lib/batches.server';

export const logSpoilage = signedInFn({
  method: 'POST',
  description: 'Logs spoiled produce, deducting stock at cost from the oldest batches first',
})
  .validator(z.object({
    productId: z.string(),
    quantity: z.number().positive(),
    reason: z.enum(['Spoilage', 'Transit Damage', 'Over-ripe']),
    date: z.string(),
  }))
  .handler(async ({ data: input, context }) => {
    const plan = await planStock(input.productId, input.quantity);
    const lostValue = plan.cost;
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
    await applyPlan(plan);
    return { lostValue };
  });
