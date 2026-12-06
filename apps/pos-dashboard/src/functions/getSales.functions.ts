import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { num } from '../lib/server';

export const getSales = signedInFn({
  method: 'GET',
  description: 'Lists sales with search, filters and pagination',
})
  .validator(z.object({
    search: z.string(),
    paymentMethod: z.string(),
    from: z.string().optional(),
    to: z.string().optional(),
    page: z.number(),
    sortDir: z.enum(['asc', 'desc']),
  }))
  .handler(async ({ data: input }) => {
    const where = `WHERE ($1 = '' OR COALESCE(c."customerName", 'Walk-in') ILIKE '%' || $1 || '%' OR s."receiptNumber"::text = $1)
      AND ($2 = '' OR s."paymentMethod" = $2)
      AND ($3::timestamptz IS NULL OR s."saleDate" >= $3::timestamptz)
      AND ($4::timestamptz IS NULL OR s."saleDate" < $4::timestamptz)`;
    const from = `FROM "ProduceSales" s
      LEFT JOIN "ProduceCustomersProduceSales" l ON l."produceSalesId" = s.id
      LEFT JOIN "ProduceCustomers" c ON c.id = l."produceCustomersId"`;
    const params = [input.search.trim().replace(/^#/, ''), input.paymentMethod, input.from ?? null, input.to ?? null];
    const dir = input.sortDir === 'asc' ? 'ASC' : 'DESC';
    const [count, rows] = await Promise.all([
      zite.sql({ query: `SELECT COUNT(*) AS n ${from} ${where}`, params }),
      zite.sql({
        query: `SELECT s.id, s."receiptNumber" AS rn, s."saleDate" AS d, COALESCE(c."customerName", 'Walk-in') AS cn,
          s."paymentMethod" AS pm, s."totalAmount" AS t ${from} ${where}
          ORDER BY s."saleDate" ${dir} NULLS LAST LIMIT 25 OFFSET ${Math.max(0, input.page) * 25}`,
        params,
      }),
    ]);
    return {
      total: num(count.rows[0]?.n),
      sales: rows.rows.map((r) => ({
        id: String(r.id),
        receiptNumber: num(r.rn),
        saleDate: String(r.d ?? ''),
        customerName: String(r.cn),
        paymentMethod: String(r.pm ?? ''),
        totalAmount: num(r.t),
      })),
    };
  });

export type GetSalesOutputType = Awaited<ReturnType<typeof getSales>>;
