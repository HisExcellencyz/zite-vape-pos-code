import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const deleteProduct = signedInFn({
  method: 'POST',
  description: 'Deletes a produce product with its units and stock row',
})
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data: input }) => {
    const [units, inv] = await Promise.all([
      zite.produceUnits.findAll({ filters: { product: input.id } }),
      zite.produceInventory.findAll({ filters: { product: input.id } }),
    ]);
    await Promise.all([
      ...units.records.map((u) => zite.produceUnits.delete({ id: u.id })),
      ...inv.records.map((i) => zite.produceInventory.delete({ id: i.id })),
    ]);
    await zite.produceProducts.delete({ id: input.id });
    return { success: true };
  });
