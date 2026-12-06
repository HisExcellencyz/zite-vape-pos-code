import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { num } from '../lib/server';

export const getSpoilage = signedInFn({
  method: 'GET',
  description: 'Lists spoilage entries with summary for the selected filters',
})
  .validator(z.object({ reason: z.string(), from: z.string().optional(), to: z.string().optional() }))
  .handler(async ({ data: input }) => {
    const res = await zite.sql({
      query: `SELECT s.id, s."date" AS d, COALESCE(p."productName", 'Deleted product') AS pn, p."baseUnit" AS bu,
          s."quantityLost" AS q, s."reason" AS r, s."lostValue" AS v
        FROM "SpoilageLog" s
        LEFT JOIN "ProduceProductsSpoilageLog" l ON l."spoilageLogId" = s.id
        LEFT JOIN "ProduceProducts" p ON p.id = l."produceProductsId"
        WHERE ($1 = '' OR s."reason" = $1)
          AND ($2::date IS NULL OR s."date"::date >= $2::date)
          AND ($3::date IS NULL OR s."date"::date <= $3::date)
        ORDER BY s."date" DESC NULLS LAST, s.autonumber_id DESC LIMIT 500`,
      params: [input.reason, input.from ?? null, input.to ?? null],
    });
    const entries = res.rows.map((r) => ({
      id: String(r.id),
      date: String(r.d ?? '').slice(0, 10),
      productName: String(r.pn),
      baseUnit: String(r.bu ?? ''),
      quantityLost: num(r.q),
      reason: String(r.r ?? ''),
      lostValue: num(r.v),
    }));
    const top = (key: 'reason' | 'productName') => {
      const m = new Map<string, number>();
      entries.forEach((e) => m.set(e[key], (m.get(e[key]) ?? 0) + e.lostValue));
      return [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
    };
    return {
      totalLost: entries.reduce((a, e) => a + e.lostValue, 0),
      topReason: top('reason'),
      topProduct: top('productName'),
      entries,
    };
  });

export type GetSpoilageOutputType = Awaited<ReturnType<typeof getSpoilage>>;
