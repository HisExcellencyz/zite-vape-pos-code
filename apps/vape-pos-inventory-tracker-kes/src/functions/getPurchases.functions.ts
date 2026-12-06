import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { branchFilter } from '../lib/branchScope';

export const getPurchases = signedInFn({
  method: 'GET',
  description: 'List purchases with optional filters',
})
  .validator(z.object({
    branchId: z.string().optional(),
    offset: z.number().optional(),
    limit: z.number().optional(),
  }))
  .handler(async ({ data: input }): Promise<any> => {
    const [{ records, hasMore }, keep] = await Promise.all([
      zite.purchases.findAll({
        limit: input.limit || 2000,
        offset: input.offset || 0,
      }),
      branchFilter(input.branchId),
    ]);
    return { purchases: records.filter(keep), hasMore };
  });