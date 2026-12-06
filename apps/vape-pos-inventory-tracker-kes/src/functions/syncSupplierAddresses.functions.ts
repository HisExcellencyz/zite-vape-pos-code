import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { ensureSupplierAddresses } from '../lib/supplierAddress';

export const syncSupplierAddresses = signedInFn({
  method: 'POST',
  description: 'Makes sure every supplier has a Supplier-type location on the Addresses page (back-fills older suppliers)',
})
  .validator(z.object({}))
  .handler(async () => {
    return { created: await ensureSupplierAddresses() };
  });