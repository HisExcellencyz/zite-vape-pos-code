import { z } from 'zod/v3';
import { signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { num } from '../lib/server';

export const deleteCustomer = signedInFn({
  method: 'POST',
  description: 'Deletes a produce customer with no outstanding debt',
})
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data: input }) => {
    const c = await zite.produceCustomers.findOne({ id: input.id });
    if (c && num(c.outstandingDebt) > 0) {
      throw new ZiteError({ code: 'BAD_REQUEST', message: 'Customer has debt', userFacingMessage: 'This customer still owes money. Clear the debt before deleting.' });
    }
    await zite.produceCustomers.delete({ id: input.id });
    return { success: true };
  });
