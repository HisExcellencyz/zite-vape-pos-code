import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { ensureInventory, setStock, num } from '../lib/server';
import { fail, openBatches, syncSellUnit } from '../lib/batches.server';

const extraUnit = z.object({ name: z.string().trim().min(1).max(40), size: z.number().positive(), price: z.number().min(0).optional() }).nullable();

export const saveProduct = signedInFn({
  method: 'POST',
  description: 'Creates or updates a produce product with its primary, secondary and tertiary units of measurement',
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
    primaryPrice: z.number().min(0).optional(),
    secondary: extraUnit,
    tertiary: extraUnit,
  }))
  .handler(async ({ data: input }) => {
    const { id, primaryPrice, secondary, tertiary, ...rest } = input;
    const names = [rest.baseUnit, secondary?.name, tertiary?.name].filter(Boolean).map((n) => n!.toLowerCase());
    if (new Set(names).size !== names.length) throw fail('Give each unit of measurement a different name.');
    const record = {
      ...rest,
      secondaryUnit: secondary?.name ?? null, secondarySize: secondary?.size ?? null,
      tertiaryUnit: tertiary?.name ?? null, tertiarySize: tertiary?.size ?? null,
    };
    let productId = id;
    let old: Awaited<ReturnType<typeof zite.produceProducts.findOne>>;
    if (productId) {
      old = await zite.produceProducts.findOne({ id: productId });
      if (old?.baseUnit && old.baseUnit !== rest.baseUnit && (await openBatches(productId)).length) {
        throw fail(`Stock is counted in ${old.baseUnit}, so the primary unit can't change while there is stock.`);
      }
      await zite.produceProducts.update({ id: productId, record });
    } else {
      const created = await zite.produceProducts.create({ record });
      productId = created.id;
    }
    // The units with a price can be sold straight away.
    await syncSellUnit(productId, { name: rest.baseUnit, oldName: old?.baseUnit, size: 1, price: primaryPrice });
    if (secondary) await syncSellUnit(productId, { ...secondary, oldName: old?.secondaryUnit });
    if (tertiary) await syncSellUnit(productId, { ...tertiary, oldName: old?.tertiaryUnit });
    const inv = await ensureInventory(productId);
    await setStock(productId, num(inv.currentStock));
    return { id: productId };
  });
