import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const getSettings = signedInFn({
  method: 'GET',
  description: 'Get business settings',
})
  .validator(z.object({}))
  .handler(async (): Promise<any> => {
    const { records } = await zite.businessSettings.findAll({ limit: 1 });
    return { settings: records[0] || null };
  });
