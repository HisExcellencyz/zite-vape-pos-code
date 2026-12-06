import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { assertCan } from '../lib/permissions';
import { transferStock as transferStockHelper } from '../lib/storages';

export const transferStock = signedInFn({
  method: 'POST',
  description: 'Transfer stock of one or more products from one storage to another. Total stock does not change.',
})
  .validator(z.object({
    fromId: z.string(),
    toId: z.string(),
    items: z.array(z.object({ productId: z.string(), quantity: z.number() })).min(1),
  }))
  .handler(async ({ data: input, context }) => {
    await assertCan(context.user.id, 'inventory', 'edit');
    const moved = await transferStockHelper(input.fromId, input.toId, input.items);
    return { success: true, moved };
  });