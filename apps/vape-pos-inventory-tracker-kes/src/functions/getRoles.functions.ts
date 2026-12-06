import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const getRoles = signedInFn({
  method: 'GET',
  description: 'List all roles',
})
  .validator(z.object({}))
  .handler(async (): Promise<any> => {
    const { records } = await zite.roles.findAll({ limit: 100 });
    return { roles: records };
  });
