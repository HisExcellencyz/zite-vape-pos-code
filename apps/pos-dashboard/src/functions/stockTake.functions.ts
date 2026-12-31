import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { assertFruit } from '../lib/fruitAccess.server';
import { addBatch, fail, r2, r3, refreshStock, setRemaining } from '../lib/batches.server';
import { settleCount } from '../lib/batchMath';
import { getInventoryRow, num, one } from '../lib/server';

export type CountLine = { product: string; unit: string; batch: string; cost: number; expected: number; counted: number };

export const saveStockTake = signedInFn({ method: 'POST', description: 'Saves a stock count, setting how much of each batch remains and valuing the difference at cost' })
  .validator(z.object({
    notes: z.string().trim().max(1000),
    products: z.array(z.object({
      productId: z.string(),
      batches: z.array(z.object({ batchId: z.string(), expected: z.number().min(0), counted: z.number().min(0) })),
      // Stock found for a product the app shows as having none.
      found: z.number().min(0).optional(),
    })).min(1).max(500),
  }))
  .handler(async ({ data, context }) => {
    await assertFruit(context.user.id, 'stocktake', 'create');
    const lines: CountLine[] = [];
    let expectedValue = 0, countedValue = 0;
    const add = (l: CountLine) => { lines.push(l); expectedValue += l.expected * l.cost; countedValue += l.counted * l.cost; };
    for (const row of data.products) {
      const p = await zite.produceProducts.findOne({ id: row.productId });
      if (!p) continue;
      const name = p.productName ?? '', unit = p.baseUnit ?? '';
      for (const c of row.batches) {
        const b = await zite.stockBatches.findOne({ id: c.batchId });
        if (!b || one(b.batchProduct) !== p.id || !['In Stock', 'Finished'].includes(b.status ?? '')) continue;
        const current = num(b.quantityRemaining);
        const counted = settleCount(c.counted, c.expected, current);
        if (counted !== current) await setRemaining(b.id, counted);
        add({ product: name, unit, batch: `#${num(b.batchNumber)}`, cost: num(b.costPerBaseUnit), expected: current, counted });
      }
      if (row.found && row.found > 0) {
        const cost = num((await getInventoryRow(p.id))?.costPricePerBaseUnit);
        await addBatch({ productId: p.id, quantity: row.found, cost, supplierName: 'Found in stock check', unitName: unit });
        add({ product: name, unit, batch: 'New', cost, expected: 0, counted: r3(row.found) });
      } else if (row.batches.length) await refreshStock(p.id);
      else add({ product: name, unit, batch: '', cost: 0, expected: 0, counted: 0 });
    }
    if (!lines.length) throw fail('Nothing was counted.');
    const take = await zite.stockTakes.create({
      record: {
        countedAt: new Date().toISOString(), countedBy: context.user.id, productsCounted: new Set(lines.map((l) => l.product)).size,
        expectedValue: r2(expectedValue), countedValue: r2(countedValue), difference: r2(countedValue - expectedValue),
        notes: data.notes, countsJson: JSON.stringify(lines),
      },
    });
    return { id: take.id, number: num(take.stockTakeNumber), difference: r2(countedValue - expectedValue) };
  });

export const getStockTakes = signedInFn({ method: 'GET', description: 'Lists past stock checks with their counts, for the variance reports' })
  .handler(async ({ context }) => {
    await assertFruit(context.user.id, 'stocktake', 'view');
    const [takes, users] = await Promise.all([
      zite.stockTakes.findAll({ limit: 60, sort: [{ field: 'countedAt', direction: 'desc' }] }),
      zite.auth.findAllUsers({ limit: 200 }),
    ]);
    const nameOf = new Map(users.records.map((u) => [u.id, u.name || u.email]));
    return {
      takes: takes.records.map((t) => {
        let lines: CountLine[] = [];
        try { lines = JSON.parse(t.countsJson || '[]'); } catch {}
        return {
          id: t.id, number: num(t.stockTakeNumber), countedAt: t.countedAt ?? '', countedBy: nameOf.get(one(t.countedBy) ?? '') ?? 'Unknown',
          products: num(t.productsCounted), expectedValue: num(t.expectedValue), countedValue: num(t.countedValue), difference: num(t.difference),
          notes: t.notes ?? '', lines,
        };
      }),
    };
  });
export type StockTakeRow = Awaited<ReturnType<typeof getStockTakes>>['takes'][0];
