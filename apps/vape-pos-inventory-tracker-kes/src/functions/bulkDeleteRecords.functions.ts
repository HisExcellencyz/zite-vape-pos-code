import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { assertCan } from '../lib/permissions';
import { removeSupplierAddress } from '../lib/supplierAddress';

export const bulkDeleteRecords = signedInFn({
  method: 'POST',
  description: 'Delete multiple records at once from any supported table',
})
  .validator(z.object({
    table: z.enum(['products', 'customers', 'suppliers', 'categories', 'sales', 'roles', 'purchaseOrders', 'addresses']),
    ids: z.array(z.string()).min(1),
  }))
  .handler(async ({ data: input, context }) => {
    const AREA_OF: Record<string, string> = {
      products: 'inventory',
      customers: 'customers',
      suppliers: 'suppliers',
      categories: 'categories',
      sales: 'income',
      roles: 'users',
      purchaseOrders: 'purchaseOrders',
      addresses: 'addresses',
    };
    await assertCan(context.user.id, AREA_OF[input.table], 'delete');
    const tableMap = {
      products: zite.products,
      customers: zite.customers,
      suppliers: zite.suppliers,
      categories: zite.categories,
      sales: zite.sales,
      roles: zite.roles,
      purchaseOrders: zite.purchaseOrders,
      addresses: zite.addresses,
    } as const;

    const table = tableMap[input.table];
    let deleted = 0;
    const errors: string[] = [];
    for (const id of input.ids) {
      try {
        await (table as any).delete({ id });
        if (input.table === 'suppliers') { try { await removeSupplierAddress(id); } catch {} }
        deleted++;
      } catch (e: any) {
        errors.push(e.message || `Failed to delete ${id}`);
      }
    }
    return { success: true, deleted, errors: errors.slice(0, 10) };
  });