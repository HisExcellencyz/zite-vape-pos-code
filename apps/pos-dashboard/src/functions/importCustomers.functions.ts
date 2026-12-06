import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const importCustomers = signedInFn({
  method: 'POST',
  description: 'Imports credit customers from a spreadsheet, matching existing ones by name',
})
  .validator(z.object({
    rows: z.array(z.object({ customerName: z.string(), phoneNumber: z.string(), creditLimit: z.number(), notes: z.string() })).max(1000),
  }))
  .handler(async ({ data: input }) => {
    const existing = await zite.produceCustomers.findAll({ limit: 2000 });
    const byName = new Map(existing.records.map((r) => [(r.customerName ?? '').trim().toLowerCase(), r.id]));
    let updated = 0, skipped = 0;
    const toCreate: { customerName: string; phoneNumber: string; creditLimit: number; notes: string; outstandingDebt: number }[] = [];
    for (const r of input.rows) {
      const name = r.customerName.trim();
      if (!name) { skipped++; continue; }
      const record = { customerName: name, phoneNumber: r.phoneNumber.trim(), creditLimit: Math.max(0, r.creditLimit || 0), notes: r.notes };
      const id = byName.get(name.toLowerCase());
      if (id) { await zite.produceCustomers.update({ id, record }); updated++; }
      else { toCreate.push({ ...record, outstandingDebt: 0 }); byName.set(name.toLowerCase(), 'pending'); }
    }
    for (let i = 0; i < toCreate.length; i += 100) {
      await zite.produceCustomers.bulkCreate({ records: toCreate.slice(i, i + 100) });
    }
    return { created: toCreate.length, updated, skipped };
  });
