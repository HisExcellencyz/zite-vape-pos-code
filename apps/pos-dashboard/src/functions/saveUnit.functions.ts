import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const saveUnit = signedInFn({
  method: 'POST',
  description: 'Creates or updates a sell unit for a product',
})
  .validator(z.object({
    id: z.string().optional(),
    productId: z.string(),
    unitName: z.string().min(1),
    baseMultiplier: z.number().positive(),
    sellingPrice: z.number().min(0),
  }))
  .handler(async ({ data: input }) => {
    const record = {
      product: input.productId,
      unitName: input.unitName,
      baseMultiplier: input.baseMultiplier,
      sellingPrice: input.sellingPrice,
    };
    if (input.id) {
      await zite.produceUnits.update({ id: input.id, record });
      return { id: input.id };
    }
    const created = await zite.produceUnits.create({ record });
    return { id: created.id };
  });
