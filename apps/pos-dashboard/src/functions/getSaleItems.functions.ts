import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { num } from '../lib/server';

export const getSaleItems = signedInFn({
  method: 'GET',
  description: 'Returns the line items of a sale',
})
  .validator(z.object({ saleId: z.string() }))
  .handler(async ({ data: input }) => {
    const res = await zite.sql({
      query: `SELECT i.id, p."productName" AS pn, p."baseUnit" AS bu, i."unitName" AS un, i."quantity" AS q,
          i."unitPrice" AS up, i."baseQuantity" AS bq, i."lineTotal" AS lt
        FROM "ProduceSaleItems" i
        JOIN "ProduceSaleItemsProduceSales" ls ON ls."produceSaleItemsId" = i.id
        LEFT JOIN "ProduceProductsProduceSaleItems" lp ON lp."produceSaleItemsId" = i.id
        LEFT JOIN "ProduceProducts" p ON p.id = lp."produceProductsId"
        WHERE ls."produceSalesId" = $1 ORDER BY i.autonumber_id`,
      params: [input.saleId],
    });
    return {
      items: res.rows.map((r) => ({
        id: String(r.id),
        productName: String(r.pn ?? 'Deleted product'),
        baseUnit: String(r.bu ?? ''),
        unitName: String(r.un ?? ''),
        quantity: num(r.q),
        unitPrice: num(r.up),
        baseQuantity: num(r.bq),
        lineTotal: num(r.lt),
      })),
    };
  });

export type GetSaleItemsOutputType = Awaited<ReturnType<typeof getSaleItems>>;
