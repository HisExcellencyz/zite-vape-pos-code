import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const bulkUpdateCategories = signedInFn({
  method: 'POST',
  description: 'Bulk activate or deactivate categories',
})
  .validator(z.object({
    categoryIds: z.array(z.string()).min(1),
    action: z.enum(['activate', 'deactivate']),
  }))
  .handler(async ({ data: input }) => {
    let updated = 0;
    for (const id of input.categoryIds) {
      await zite.categories.update({ id, record: { active: input.action === 'activate' } });
      updated++;
    }
    return { success: true, updated };
  });