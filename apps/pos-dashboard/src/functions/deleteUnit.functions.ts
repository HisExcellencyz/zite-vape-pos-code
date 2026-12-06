import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const deleteUnit = signedInFn({
  method: 'POST',
  description: 'Deletes a sell unit',
})
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data: input }) => {
    await zite.produceUnits.delete({ id: input.id });
    return { success: true };
  });
