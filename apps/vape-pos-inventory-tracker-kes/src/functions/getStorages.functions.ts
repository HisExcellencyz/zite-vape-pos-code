import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { ensureStorages } from '../lib/storages';

export const getStorages = signedInFn({
  method: 'POST',
  description: 'List storages (Office, custom storages and one per Own Rider) with the stock held in each. The Office quantity of a product is its total stock minus the quantities in the other storages.',
})
  .validator(z.object({}))
  .handler(async (): Promise<any> => {
    const { storages, stock } = await ensureStorages();
    return { storages, stock };
  });