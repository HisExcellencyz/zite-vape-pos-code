import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const recordDeposit = signedInFn({
  method: 'POST',
  description: 'Record a deposit to a supplier',
})
  .validator(z.object({
    supplierId: z.string(),
    amount: z.number().min(0.01),
    notes: z.string().optional(),
    branchId: z.string().optional(),
  }))
  .handler(async ({ data: input }): Promise<any> => {
    const supplier = await zite.suppliers.findOne({ id: input.supplierId });
    if (!supplier) throw new Error('Supplier not found');

    const newBalance = (supplier.depositBalance || 0) + input.amount;

    // Create deposit record
    const deposit = await zite.supplierDeposits.create({
      record: {
        supplier: input.supplierId,
        amount: input.amount,
        date: new Date().toISOString().split('T')[0],
        notes: input.notes || null,
        branch: input.branchId || null,
      },
    });

    // Update supplier balance
    await zite.suppliers.update({
      id: input.supplierId,
      record: { depositBalance: newBalance },
    });

    // Record transaction
    await zite.supplierTransactions.create({
      record: {
        supplier: input.supplierId,
        type: 'Deposit',
        amount: input.amount,
        runningBalance: newBalance,
        transactionDate: new Date().toISOString(),
        notes: input.notes || `Deposit #${deposit.depositNumber || deposit.id}`,
      },
    });

    return { success: true, deposit };
  });
