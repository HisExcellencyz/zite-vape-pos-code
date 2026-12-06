import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const bulkUpdateProducts = signedInFn({
  method: 'POST',
  description: 'Bulk update products (stock, prices, status, category)',
})
  .validator(z.object({
    productIds: z.array(z.string()),
    action: z.enum(['activate', 'deactivate', 'updateStock', 'updatePrices', 'assignCategory']),
    stockQuantity: z.number().optional(),
    costPrice: z.number().optional(),
    sellingPrice: z.number().optional(),
    categoryId: z.string().optional(),
  }))
  .handler(async ({ data: input }) => {
    let updated = 0;
    for (const id of input.productIds) {
      const record: Record<string, unknown> = {};
      switch (input.action) {
        case 'activate': record.status = 'Active'; break;
        case 'deactivate': record.status = 'Inactive'; break;
        case 'updateStock':
          if (input.stockQuantity != null) record.stockQuantity = input.stockQuantity;
          break;
        case 'updatePrices':
          if (input.costPrice != null) record.costPrice = input.costPrice;
          if (input.sellingPrice != null) record.sellingPrice = input.sellingPrice;
          break;
        case 'assignCategory':
          if (input.categoryId) record.category = input.categoryId;
          break;
      }
      if (Object.keys(record).length > 0) {
        await zite.products.update({ id, record });
        updated++;
      }
    }
    return { success: true, updated };
  });