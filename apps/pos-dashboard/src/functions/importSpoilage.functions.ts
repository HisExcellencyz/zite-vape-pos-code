import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { applyPlan, planStock } from '../lib/batches.server';
import { errMsg } from '../lib/format';

const REASONS = ['Spoilage', 'Transit Damage', 'Over-ripe'] as const;

export const importSpoilage = signedInFn({
  method: 'POST',
  description: 'Imports waste entries from a spreadsheet, deducting stock at cost',
})
  .validator(z.object({
    rows: z.array(z.object({ sku: z.string(), productName: z.string(), quantity: z.number(), reason: z.string(), date: z.string() })).max(500),
  }))
  .handler(async ({ data: input, context }) => {
    const products = await zite.produceProducts.findAll({ limit: 2000 });
    const find = (sku: string, name: string) => products.records.find((p) =>
      (sku && (p.sku ?? '').toLowerCase() === sku.trim().toLowerCase()) || (name && (p.productName ?? '').toLowerCase() === name.trim().toLowerCase()));
    let created = 0;
    const problems: string[] = [];
    for (const [i, r] of input.rows.entries()) {
      const p = find(r.sku, r.productName);
      const line = `Row ${i + 2}`;
      if (!p) { problems.push(`${line}: product not found`); continue; }
      if (!(r.quantity > 0)) { problems.push(`${line}: quantity must be above 0`); continue; }
      let plan: Awaited<ReturnType<typeof planStock>>;
      try { plan = await planStock(p.id, r.quantity, p.productName, p.baseUnit); } catch (e) { problems.push(`${line}: ${errMsg(e)}`); continue; }
      const reason = (REASONS as readonly string[]).includes(r.reason) ? (r.reason as (typeof REASONS)[number]) : 'Spoilage';
      const date = /^\d{4}-\d{2}-\d{2}/.test(r.date) ? r.date.slice(0, 10) : new Date().toISOString().slice(0, 10);
      await zite.spoilageLog.create({ record: {
        date, product: p.id, quantityLost: r.quantity, reason,
        lostValue: plan.cost, loggedBy: context.user.id,
      } });
      await applyPlan(plan);
      created++;
    }
    return { created, skipped: input.rows.length - created, problems: problems.slice(0, 20) };
  });
