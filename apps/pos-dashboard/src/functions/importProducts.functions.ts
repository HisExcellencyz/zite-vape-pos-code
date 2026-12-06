import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { one, num, ensureInventory, setStock } from '../lib/server';

const CATS = ['Fruits', 'Vegetables', 'Herbs & Spices', 'Other'] as const;
const BASES = ['kg', 'box', 'piece', 'g'] as const;

export const importProducts = signedInFn({
  method: 'POST',
  description: 'Imports products and their sell units from a spreadsheet, matching existing products by SKU',
})
  .validator(z.object({
    rows: z.array(z.object({
      productName: z.string(),
      sku: z.string(),
      category: z.string(),
      baseUnit: z.string(),
      reorderThreshold: z.number(),
      imageUrl: z.string(),
      openingStock: z.number().optional(),
      costPerBaseUnit: z.number().optional(),
      units: z.array(z.object({ unitName: z.string(), baseMultiplier: z.number(), sellingPrice: z.number() })),
    })).max(500),
  }))
  .handler(async ({ data: input, context }) => {
    const [existing, units] = await Promise.all([
      zite.produceProducts.findAll({ limit: 2000 }),
      zite.produceUnits.findAll({ limit: 2000 }),
    ]);
    const bySku = new Map(existing.records.filter((r) => r.sku).map((r) => [r.sku!.toLowerCase(), r.id]));
    let created = 0, updated = 0, skipped = 0;
    for (const row of input.rows) {
      if (!row.productName.trim()) { skipped++; continue; }
      const record = {
        productName: row.productName.trim(),
        sku: row.sku.trim(),
        category: (CATS as readonly string[]).includes(row.category) ? (row.category as (typeof CATS)[number]) : 'Other',
        baseUnit: (BASES as readonly string[]).includes(row.baseUnit) ? (row.baseUnit as (typeof BASES)[number]) : 'kg',
        reorderThreshold: Math.max(0, row.reorderThreshold || 0),
        ...(row.imageUrl ? { imageUrl: row.imageUrl } : {}),
      };
      let id = row.sku ? bySku.get(row.sku.trim().toLowerCase()) : undefined;
      if (id) { await zite.produceProducts.update({ id, record }); updated++; }
      else {
        const c = await zite.produceProducts.create({ record: { ...record, active: true } });
        id = c.id; created++;
        const open = row.openingStock ?? 0;
        if (open > 0) {
          await zite.stockReceipts.create({ record: { receivedAt: new Date().toISOString(), product: id, quantityReceived: open, totalCost: open * Math.max(0, row.costPerBaseUnit ?? 0), supplierName: 'Opening stock (import)', receivedBy: context.user.id } });
          await ensureInventory(id);
          await setStock(id, open, Math.max(0, row.costPerBaseUnit ?? 0));
        }
        if (record.sku) bySku.set(record.sku.toLowerCase(), id);
      }
      const inv = await ensureInventory(id);
      await setStock(id, num(inv.currentStock));
      const mine = units.records.filter((u) => one(u.product) === id);
      for (const u of row.units) {
        if (!u.unitName.trim() || !(u.baseMultiplier > 0)) continue;
        const rec = { product: id, unitName: u.unitName.trim(), baseMultiplier: u.baseMultiplier, sellingPrice: Math.max(0, u.sellingPrice) };
        const match = mine.find((m) => (m.unitName ?? '').toLowerCase() === rec.unitName.toLowerCase());
        if (match) await zite.produceUnits.update({ id: match.id, record: rec });
        else await zite.produceUnits.create({ record: rec });
      }
    }
    return { created, updated, skipped };
  });
