import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { num } from '../lib/server';

export const getCustomerStatement = signedInFn({
  method: 'POST',
  description: 'Returns a customer statement of credit sales and repayments',
})
  .validator(z.object({ customerId: z.string() }))
  .handler(async ({ data: input }) => {
    const [sales, pays] = await Promise.all([
      zite.sql({
        query: `SELECT s.id, s."receiptNumber" AS n, s."saleDate" AS d, s."totalAmount" AS t
          FROM "ProduceSales" s JOIN "ProduceCustomersProduceSales" l ON l."produceSalesId" = s.id
          WHERE l."produceCustomersId" = $1 AND s."paymentMethod" = 'Store Credit'
          ORDER BY s."saleDate" DESC LIMIT 200`,
        params: [input.customerId],
      }),
      zite.sql({
        query: `SELECT p.id, p."paidAt" AS d, p."amount" AS a, p."method" AS m
          FROM "DebtPayments" p JOIN "DebtPaymentsProduceCustomers" l ON l."debtPaymentsId" = p.id
          WHERE l."produceCustomersId" = $1 ORDER BY p."paidAt" DESC LIMIT 200`,
        params: [input.customerId],
      }),
    ]);
    const entries = [
      ...sales.rows.map((r) => ({ id: String(r.id), type: 'sale' as const, date: String(r.d ?? ''), label: `Credit sale #${r.n}`, amount: num(r.t) })),
      ...pays.rows.map((r) => ({ id: String(r.id), type: 'payment' as const, date: String(r.d ?? ''), label: `Repayment (${r.m ?? 'Cash'})`, amount: num(r.a) })),
    ].sort((a, b) => b.date.localeCompare(a.date));
    return { entries };
  });

export type GetCustomerStatementOutputType = Awaited<ReturnType<typeof getCustomerStatement>>;
