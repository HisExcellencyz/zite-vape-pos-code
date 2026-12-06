import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { loadCategoryRows } from '../lib/categoryParents';

export const getCategories = signedInFn({
  method: 'GET',
  description: 'List categories. Each row carries parentId (null for a top-level category, otherwise the id of the category it sits under).',
})
  .validator(z.object({}))
  .handler(async (): Promise<any> => {
    return { categories: await loadCategoryRows() };
  });