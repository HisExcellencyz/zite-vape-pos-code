import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { num, one, agingBucket } from '../lib/server';

export const getDashboard = signedInFn({
  method: 'GET',
  description: 'Computes P&L, unit-type breakdown, low stock and debt aging',
})
  .validator(z.object({ from: z.string(), to: z.string() }))
  .handler(async ({ data: input }) => {
    const p = [input.from, input.to];
    const [value, pl, sp, units, products, inv, customers, courier] = await Promise.all([
      zite.sql({ query: `SELECT COALESCE(SUM("quantityRemaining" * "costPerBaseUnit"),0) AS v, COUNT(*) AS n FROM "StockBatches" WHERE "status" = 'In Stock'`, params: [] }),
      zite.sql({
        query: `SELECT COALESCE(SUM("totalAmount"),0) AS r, COALESCE(SUM("costOfGoods"),0) AS c, COUNT(*) AS n
          FROM "ProduceSales" WHERE "saleDate" >= $1::timestamptz AND "saleDate" < $2::timestamptz`,
        params: p,
      }),
      zite.sql({
        query: `SELECT COALESCE(SUM("lostValue"),0) AS v FROM "SpoilageLog"
          WHERE "date" >= $1::timestamptz AND "date" < $2::timestamptz`,
        params: p,
      }),
      zite.sql({
        query: `SELECT COALESCE(NULLIF(i."unitName", ''), 'Other') AS u, SUM(i."lineTotal") AS r, SUM(i."quantity") AS q
          FROM "ProduceSaleItems" i
          JOIN "ProduceSaleItemsProduceSales" l ON l."produceSaleItemsId" = i.id
          JOIN "ProduceSales" s ON s.id = l."produceSalesId"
          WHERE s."saleDate" >= $1::timestamptz AND s."saleDate" < $2::timestamptz
          GROUP BY 1 ORDER BY 2 DESC`,
        params: p,
      }),
      zite.produceProducts.findAll({ limit: 2000 }),
      zite.produceInventory.findAll({ limit: 2000 }),
      zite.produceCustomers.findAll({ limit: 2000, filters: { outstandingDebt: { gt: 0 } } }),
      zite.sql({
        query: `SELECT COALESCE(SUM("courierFee"),0) AS fees FROM "ProducePurchases" WHERE "courierFee" > 0 AND "status" <> 'Cancelled' AND "purchaseDate" >= $1::timestamptz AND "purchaseDate" < $2::timestamptz`,
        params: p,
      }),
    ]);
    const invBy = new Map(inv.records.map((r) => [one(r.product), num(r.currentStock)]));
    const lowStock = products.records
      .filter((r) => r.active !== false)
      .map((r) => ({ id: r.id, productName: r.productName ?? '', baseUnit: r.baseUnit ?? '', stock: invBy.get(r.id) ?? 0, threshold: num(r.reorderThreshold) }))
      .filter((r) => r.stock <= r.threshold)
      .sort((a, b) => a.stock / (a.threshold || 1) - b.stock / (b.threshold || 1));
    const buckets = ['0-7', '8-15', '16-29', '30+'].map((b) => ({ bucket: b, amount: 0, count: 0 }));
    customers.records.forEach((c) => {
      const debt = num(c.outstandingDebt);
      const b = buckets.find((x) => x.bucket === agingBucket(c.debtSince, debt));
      if (b) { b.amount += debt; b.count += 1; }
    });
    return {
      revenue: num(pl.rows[0]?.r),
      cogs: num(pl.rows[0]?.c),
      spoilage: num(sp.rows[0]?.v),
      courier: num(courier.rows[0]?.fees),
      saleCount: num(pl.rows[0]?.n),
      stockValue: num(value.rows[0]?.v),
      batchCount: num(value.rows[0]?.n),
      byUnit: units.rows.map((r) => ({ unitName: String(r.u), revenue: num(r.r), quantity: num(r.q) })),
      lowStock,
      aging: buckets,
    };
  });

export type GetDashboardOutputType = Awaited<ReturnType<typeof getDashboard>>;
