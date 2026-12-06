import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { branchFilter } from '../lib/branchScope';

export const getIncome = signedInFn({
  method: 'POST',
  description: 'List other income entries, newest first',
})
  .validator(z.object({
    branchId: z.string().optional(),
    limit: z.number().optional(),
  }))
  .handler(async ({ data: input }): Promise<any> => {
    const [{ records }, keep] = await Promise.all([zite.otherIncome.findAll({ limit: input.limit || 500 }), branchFilter(input.branchId)]);
    const income = records.filter(keep).sort((a, b) =>
      String(b.incomeDate || '').localeCompare(String(a.incomeDate || '')),
    );
    return { income };
  });