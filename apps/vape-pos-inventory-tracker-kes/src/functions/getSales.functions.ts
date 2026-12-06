import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { branchFilter } from '../lib/branchScope';

export const getSales = signedInFn({
  method: 'GET',
  description: 'List sales with optional filters',
})
  .validator(z.object({
    search: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    status: z.string().optional(),
    branchId: z.string().optional(),
    offset: z.number().optional(),
    limit: z.number().optional(),
  }))
  .handler(async ({ data: input }): Promise<any> => {
    const filters: Record<string, unknown> = {};
    if (input.status) filters.status = input.status;

    const [{ records, hasMore }, keep] = await Promise.all([
      zite.sales.findAll({
        filters: Object.keys(filters).length > 0 ? filters : undefined,
        limit: input.limit || 2000,
        offset: input.offset || 0,
      }),
      branchFilter(input.branchId),
    ]);
    return { sales: records.filter(keep), hasMore };
  });