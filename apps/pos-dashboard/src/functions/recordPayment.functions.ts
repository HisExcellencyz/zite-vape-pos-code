import { z } from 'zod/v3';
import { signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { num, refreshDebtSince } from '../lib/server';

export const recordPayment = signedInFn({
  method: 'POST',
  description: 'Records a customer debt repayment',
})
  .validator(z.object({
    customerId: z.string(),
    amount: z.number().positive(),
    method: z.enum(['Cash', 'Mobile Payment']),
  }))
  .handler(async ({ data: input, context }) => {
    const c = await zite.produceCustomers.findOne({ id: input.customerId });
    if (!c) throw new ZiteError({ code: 'BAD_REQUEST', message: 'Not found', userFacingMessage: 'Customer not found.' });
    const owed = num(c.outstandingDebt);
    if (input.amount > owed + 0.001) {
      throw new ZiteError({ code: 'BAD_REQUEST', message: 'Overpayment', userFacingMessage: `Payment exceeds the amount owed (KES ${owed.toFixed(2)}).` });
    }
    await zite.debtPayments.create({
      record: {
        customer: input.customerId,
        amount: input.amount,
        paidAt: new Date().toISOString(),
        method: input.method,
        recordedBy: context.user.id,
      },
    });
    const remaining = Math.max(0, Math.round((owed - input.amount) * 100) / 100);
    await zite.produceCustomers.update({ id: input.customerId, record: { outstandingDebt: remaining } });
    await refreshDebtSince(input.customerId, remaining);
    return { outstandingDebt: remaining };
  });
