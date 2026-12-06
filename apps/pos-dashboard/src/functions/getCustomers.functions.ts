import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { agingBucket, num } from '../lib/server';

export const getCustomers = signedInFn({
  method: 'GET',
  description: 'Lists produce customers with debt and aging bucket',
})
  .validator(z.object({}))
  .handler(async () => {
    const { records } = await zite.produceCustomers.findAll({
      limit: 2000,
      sort: [{ field: 'customerName', direction: 'asc' }],
    });
    return {
      customers: records.map((c) => {
        const debt = num(c.outstandingDebt);
        return {
          id: c.id,
          customerName: c.customerName ?? '',
          phoneNumber: c.phoneNumber ?? '',
          creditLimit: num(c.creditLimit),
          outstandingDebt: debt,
          debtSince: c.debtSince ?? null,
          aging: agingBucket(c.debtSince, debt),
          notes: c.notes ?? '',
        };
      }),
    };
  });

export type GetCustomersOutputType = Awaited<ReturnType<typeof getCustomers>>;
