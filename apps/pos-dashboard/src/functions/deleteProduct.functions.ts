import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { fail } from '../lib/batches.server';

export const deleteProduct = signedInFn({
  method: 'POST',
  description: 'Deletes a produce product with its units and stock row',
})
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data: input }) => {
    const { records: batches } = await zite.stockBatches.findAll({ filters: { batchProduct: input.id }, limit: 2000 });
    if (batches.some((b) => b.status === 'Ordered')) throw fail('This product is in a purchase that has not arrived yet. Confirm or cancel that purchase first.');
    // Batches stay as purchase history, but stop counting as stock.
    for (const b of batches) if (b.status === 'In Stock') await zite.stockBatches.update({ id: b.id, record: { status: 'Finished', quantityRemaining: 0 } });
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
