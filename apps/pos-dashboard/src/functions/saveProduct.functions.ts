import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { ensureInventory, setStock, num } from '../lib/server';

export const saveProduct = signedInFn({
  method: 'POST',
  description: 'Creates or updates a produce product',
})
  .validator(z.object({
    id: z.string().optional(),
    productName: z.string().min(1),
    sku: z.string(),
    category: z.string(),
    baseUnit: z.string(),
    reorderThreshold: z.number().min(0),
    active: z.boolean(),
    imageUrl: z.string().optional(),
  }))
  .handler(async ({ data: input }) => {
    const { id, ...record } = input;
    let productId = id;
    if (productId) {
      await zite.produceProducts.update({ id: productId, record });
    } else {
      const created = await zite.produceProducts.create({ record });
      productId = created.id;
    }
    const inv = await ensureInventory(productId);
    await setStock(productId, num(inv.currentStock));
    return { id: productId };
  });
