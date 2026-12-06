import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { getAccess } from '../lib/permissions';

/** Built-in types that always exist. */
const DEFAULTS: { name: string; type: 'Other Expense' | 'Income' }[] = [{ name: 'Battery Swap', type: 'Other Expense' }];

export const listEntryTypes = signedInFn({
  method: 'GET',
  description: 'Lists the expense and income types (seeding Battery Swap when missing)',
}).handler(async () => {
  const { records } = await zite.expenseCategories.findAll({ limit: 500 });
  const missing = DEFAULTS.filter(d => !records.some(r => (r.categoryName || '').toLowerCase() === d.name.toLowerCase() && r.type === d.type));
  let all = records;
  if (missing.length) {
    const created = await zite.expenseCategories.bulkCreate({ records: missing.map(m => ({ categoryName: m.name, type: m.type, active: true })) });
    all = [...records, ...created.records];
  }
  const map = (t: string) => all
    .filter(r => r.type === t && r.active !== false)
    .map(r => ({ id: r.id, name: r.categoryName || '' }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return { expense: map('Other Expense'), income: map('Income') };
});

export const createEntryType = signedInFn({
  method: 'POST',
  description: 'Creates a new expense or income type',
})
  .validator(z.object({ name: z.string().trim().min(1).max(80), kind: z.enum(['expense', 'income']) }))
  .handler(async ({ data, context }) => {
    const access = await getAccess(context.user.id);
    const area = data.kind === 'expense' ? 'expenses' : 'income';
    if (!access.can('entryTypes', 'create') && !access.can(area, 'create')) {
      throw new Error('You do not have permission to create types.');
    }
    const type = data.kind === 'expense' ? 'Other Expense' : 'Income';
    const { records } = await zite.expenseCategories.findAll({ filters: { type }, limit: 500 });
    const ex = records.find(r => (r.categoryName || '').toLowerCase() === data.name.toLowerCase());
    if (ex) {
      if (ex.active === false) await zite.expenseCategories.update({ id: ex.id, record: { active: true } });
      return { id: ex.id, name: ex.categoryName || data.name };
    }
    const r = await zite.expenseCategories.create({ record: { categoryName: data.name, type, active: true } });
    return { id: r.id, name: data.name };
  });
