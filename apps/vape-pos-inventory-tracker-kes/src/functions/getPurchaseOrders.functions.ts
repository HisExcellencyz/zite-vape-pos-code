import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { branchFilter } from '../lib/branchScope';

export const getPurchaseOrders = signedInFn({
  method: 'GET',
  description: 'List purchase orders with supplier info',
})
  .validator(z.object({
    status: z.string().optional(),
    branchId: z.string().optional(),
  }))
  .handler(async ({ data: input }): Promise<any> => {
    const filters: any = {};
    if (input.status) filters.status = input.status;
    const { records: all } = await zite.purchaseOrders.findAll({ filters, limit: 500 });
    const records = all.filter(await branchFilter(input.branchId));

    // Enrich with supplier names
    const supplierIds = [...new Set(records.map(r => r.supplier?.[0]).filter((x): x is string => !!x))];
    const supplierMap: Record<string, string> = {};
    for (const sid of supplierIds) {
      const s = await zite.suppliers.findOne({ id: sid });
      if (s) supplierMap[sid] = s.supplierName || 'Unknown';
    }

    const orders = records.map(r => ({
      ...r,
      supplierName: r.supplier?.[0] ? supplierMap[r.supplier[0]] || 'Unknown' : 'None',
    }));

    return { orders };
  });
