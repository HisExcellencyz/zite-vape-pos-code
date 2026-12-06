import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const saveCustomer = signedInFn({
  method: 'POST',
  description: 'Creates or updates a produce customer',
})
  .validator(z.object({
    id: z.string().optional(),
    customerName: z.string().min(1),
    phoneNumber: z.string(),
    creditLimit: z.number().min(0),
    notes: z.string(),
  }))
  .handler(async ({ data: input }) => {
    const { id, ...record } = input;
    if (id) {
      await zite.produceCustomers.update({ id, record });
      return { id };
    }
    const c = await zite.produceCustomers.create({ record: { ...record, outstandingDebt: 0 } });
    return { id: c.id };
  });
