import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { one, num } from '../lib/server';

const unit = z.object({ id: z.string(), unitName: z.string(), baseMultiplier: z.number(), sellingPrice: z.number() });

export const getCatalog = signedInFn({
  method: 'GET',
  description: 'Lists produce products with stock, cost and sell units',
})
  .validator(z.object({}))
  .handler(async () => {
    const [p, u, inv] = await Promise.all([
      zite.produceProducts.findAll({ limit: 2000, sort: [{ field: 'productName', direction: 'asc' }] }),
      zite.produceUnits.findAll({ limit: 2000 }),
      zite.produceInventory.findAll({ limit: 2000 }),
    ]);
    const invBy = new Map(inv.records.map((r) => [one(r.product), r]));
    return {
      products: p.records.map((r) => {
        const i = invBy.get(r.id);
        const stock = num(i?.currentStock);
        const threshold = num(r.reorderThreshold);
        return {
          id: r.id,
          productName: r.productName ?? '',
          sku: r.sku ?? '',
          category: r.category ?? 'Other',
          baseUnit: r.baseUnit ?? 'kg',
          reorderThreshold: threshold,
          active: r.active !== false,
          imageUrl: r.imageUrl ?? '',
          currentStock: stock,
          costPrice: num(i?.costPricePerBaseUnit),
          lowStock: stock <= threshold,
          units: u.records
            .filter((x) => one(x.product) === r.id)
            .map((x) => ({ id: x.id, unitName: x.unitName ?? '', baseMultiplier: num(x.baseMultiplier), sellingPrice: num(x.sellingPrice) }))
            .sort((a, b) => b.baseMultiplier - a.baseMultiplier),
        };
      }),
    };
  });

export type GetCatalogOutputType = Awaited<ReturnType<typeof getCatalog>>;
