import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { one, num } from '../lib/server';


export const getCatalog = signedInFn({
  method: 'GET',
  description: 'Lists produce products with stock, batches, cost and units',
})
  .validator(z.object({}))
  .handler(async () => {
    const [p, u, inv, b] = await Promise.all([
      zite.produceProducts.findAll({ limit: 2000, sort: [{ field: 'productName', direction: 'asc' }] }),
      zite.produceUnits.findAll({ limit: 2000 }),
      zite.produceInventory.findAll({ limit: 2000 }),
      zite.stockBatches.findAll({ filters: { status: { in: ['In Stock', 'Ordered'] } }, limit: 2000 }),
    ]);
    const batchesOf = new Map<string, typeof b.records>();
    b.records.forEach((x) => { const id = one(x.batchProduct); if (id) batchesOf.set(id, [...(batchesOf.get(id) ?? []), x]); });
    const invBy = new Map(inv.records.map((r) => [one(r.product), r]));
    return {
      products: p.records.map((r) => {
        const i = invBy.get(r.id);
        const stock = num(i?.currentStock);
        const threshold = num(r.reorderThreshold);
        const mine = batchesOf.get(r.id) ?? [];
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
          secondaryUnit: r.secondaryUnit ?? '',
          secondarySize: num(r.secondarySize),
          tertiaryUnit: r.tertiaryUnit ?? '',
          tertiarySize: num(r.tertiarySize),
          onOrder: mine.filter((x) => x.status === 'Ordered').reduce((a, x) => a + num(x.quantityOrdered), 0),
          // Oldest first: the order they are sold in.
          batches: mine.filter((x) => x.status === 'In Stock')
            .map((x) => ({ id: x.id, batchNumber: num(x.batchNumber), remaining: num(x.quantityRemaining), arrived: num(x.quantityArrived), cost: num(x.costPerBaseUnit), arrivedAt: x.arrivedAt ?? '', supplierName: x.supplierName ?? '' }))
            .sort((x, y) => x.arrivedAt.localeCompare(y.arrivedAt) || x.batchNumber - y.batchNumber),
          units: u.records
            .filter((x) => one(x.product) === r.id)
            .map((x) => ({ id: x.id, unitName: x.unitName ?? '', baseMultiplier: num(x.baseMultiplier), sellingPrice: num(x.sellingPrice) }))
            .sort((a, b) => b.baseMultiplier - a.baseMultiplier),
        };
      }),
    };
  });

export type GetCatalogOutputType = Awaited<ReturnType<typeof getCatalog>>;
export type CatalogProduct = GetCatalogOutputType['products'][0];
export type CatalogBatch = CatalogProduct['batches'][0];
