import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { assertFruit } from '../lib/fruitAccess.server';
import { getDatabaseUsage, saveRecordLimit } from '../lib/dbUsage.server';

export const getDbUsage = signedInFn({ method: 'GET', description: 'How full the shared Zite database is' })
  .handler(() => getDatabaseUsage());

export const setDbLimit = signedInFn({ method: 'POST', description: 'Sets how many records the Zite plan allows, which decides when Archive may remove old data' })
  .validator(z.object({ recordLimit: z.number().int().min(1000).max(10_000_000) }))
  .handler(async ({ data, context }) => {
    await assertFruit(context.user.id, 'settings', 'edit');
    await saveRecordLimit(data.recordLimit);
    return getDatabaseUsage();
  });
