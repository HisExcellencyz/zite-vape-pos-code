import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const savePurchaseOrder = signedInFn({
  method: 'POST',
  description: 'Create or update a purchase order (LPO)',
})
  .validator(z.object({
    id: z.string().optional(),
    supplierId: z.string(),
    branchId: z.string().optional(),
    orderDate: z.string(),
    expectedDeliveryDate: z.string().optional(),
    notes: z.string().optional(),
    courierFee: z.number().min(0).optional(),
    items: z.array(z.object({
      productId: z.string(),
      productName: z.string(),
      sku: z.string().optional(),
      quantity: z.number().min(1),
      unitPrice: z.number(),
      verified: z.boolean().optional(),
      verifiedQty: z.number().optional(),
    })),
  }))
  .handler(async ({ data: input }): Promise<any> => {
    const courierFee = input.courierFee || 0;
    const total = input.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0) + courierFee;
    const itemsJson = JSON.stringify(input.items);

    // Generate LPO number
    const existing = input.id ? [] : (await zite.purchaseOrders.findAll({ limit: 2000 })).records;
    const last = existing.reduce<number>((m, o) => Math.max(m, Number(/^LPO-(\d{1,6})$/i.exec(o.lpoNumber || '')?.[1]) || 0), 0);
    const lpoNum = input.id ? undefined : `LPO-${String(last + 1).padStart(4, '0')}`;

    if (input.id) {
      await zite.purchaseOrders.update({
        id: input.id,
        record: {
          supplier: input.supplierId,
          branch: input.branchId || null,
          orderDate: input.orderDate,
          expectedDeliveryDate: input.expectedDeliveryDate || null,
          notes: input.notes || null,
          totalAmount: total,
          courierFee,
          itemsJson,
        },
      });
      const order = await zite.purchaseOrders.findOne({ id: input.id });
      return { success: true, order };
    } else {
      const order = await zite.purchaseOrders.create({
        record: {
          lpoNumber: lpoNum!,
          supplier: input.supplierId,
          branch: input.branchId || null,
          orderDate: input.orderDate,
          expectedDeliveryDate: input.expectedDeliveryDate || null,
          status: 'draft',
          totalAmount: total,
          courierFee,
          notes: input.notes || null,
          itemsJson,
        },
      });
      return { success: true, order };
    }
  });
