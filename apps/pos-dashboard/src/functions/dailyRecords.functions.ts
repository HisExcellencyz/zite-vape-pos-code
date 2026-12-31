import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { assertFruit } from '../lib/fruitAccess.server';
import { fail, r2 } from '../lib/batches.server';
import { num, one } from '../lib/server';

const DAY = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const money = z.number().min(0).max(1e12);
/** Today in Kenya, as YYYY-MM-DD. */
const today = () => new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);

export const getDailyRecords = signedInFn({ method: 'GET', description: 'Lists the daily money records typed in by hand, newest day first' })
  .handler(async ({ context }) => {
    await assertFruit(context.user.id, 'daily', 'view');
    const [days, users] = await Promise.all([
      zite.dailyRecords.findAll({ limit: 1000, sort: [{ field: 'day', direction: 'desc' }] }),
      zite.auth.findAllUsers({ limit: 200 }),
    ]);
    const nameOf = new Map(users.records.map((u) => [u.id, u.name || u.email]));
    return {
      records: days.records.map((d) => ({
        id: d.id, day: d.day ?? '', collection: num(d.collection), expenses: num(d.expenses), debtsPaid: num(d.debtsPaid), unpaid: num(d.unpaid),
        outstanding: num(d.outstandingDebts), inHand: r2(num(d.collection) + num(d.debtsPaid) - num(d.expenses)),
        notes: d.notes ?? '', recordedBy: nameOf.get(one(d.recordedBy) ?? '') ?? 'Unknown',
      })),
    };
  });
export type DailyRow = Awaited<ReturnType<typeof getDailyRecords>>['records'][0];

/** What the app itself saw on a day, to compare with or fill in. The app has no expenses, so those are always typed. */
export const getDayFigures = signedInFn({ method: 'GET', description: 'Adds up one day of sales, credit sales and debt payments, with the outstanding debt of the last recorded day before it' })
  .validator(z.object({ day: DAY }))
  .handler(async ({ data, context }) => {
    await assertFruit(context.user.id, 'daily', 'view');
    const start = new Date(`${data.day}T00:00:00+03:00`), end = new Date(start.getTime() + 86400000);
    const span = [start.toISOString(), end.toISOString()];
    const [sales, paid, before, customers] = await Promise.all([
      zite.sql({
        query: `SELECT COALESCE(SUM(CASE WHEN "paymentMethod" = 'Store Credit' THEN 0 ELSE "totalAmount" + COALESCE("deliveryFee",0) END),0) AS collected,
            COALESCE(SUM(CASE WHEN "paymentMethod" = 'Store Credit' THEN "totalAmount" ELSE 0 END),0) AS credit
          FROM "ProduceSales" WHERE "saleDate" >= $1::timestamptz AND "saleDate" < $2::timestamptz`,
        params: span,
      }),
      zite.sql({ query: `SELECT COALESCE(SUM("amount"),0) AS paid FROM "DebtPayments" WHERE "paidAt" >= $1::timestamptz AND "paidAt" < $2::timestamptz`, params: span }),
      zite.dailyRecords.findAll({ sort: [{ field: 'day', direction: 'desc' }], limit: 1000 }),
      zite.produceCustomers.findAll({ limit: 2000, filters: { outstandingDebt: { gt: 0 } } }),
    ]);
    const last = before.records.find((r) => (r.day ?? '') < data.day);
    return {
      collection: r2(num(sales.rows[0]?.collected)), unpaid: r2(num(sales.rows[0]?.credit)), debtsPaid: r2(num(paid.rows[0]?.paid)),
      /** What customers owe in the app right now. */
      owedNow: r2(customers.records.reduce((a, c) => a + num(c.outstandingDebt), 0)),
      previous: last ? { day: last.day ?? '', outstanding: num(last.outstandingDebts) } : null,
    };
  });

export const saveDailyRecord = signedInFn({ method: 'POST', description: 'Saves the money figures of one day. Each day has one record.' })
  .validator(z.object({
    id: z.string().optional(), day: DAY, collection: money, expenses: money, debtsPaid: money, unpaid: money, outstanding: money, notes: z.string().trim().max(1000),
  }))
  .handler(async ({ data, context }) => {
    await assertFruit(context.user.id, 'daily', data.id ? 'edit' : 'create');
    if (data.day > today()) throw fail('That day has not come yet. Choose today or an earlier day.');
    const { records } = await zite.dailyRecords.findAll({ filters: { day: data.day }, limit: 1 });
    if (records[0] && records[0].id !== data.id) throw fail('That day already has a record. Open it from the list to change it.');
    const record = {
      day: data.day, collection: r2(data.collection), expenses: r2(data.expenses), debtsPaid: r2(data.debtsPaid), unpaid: r2(data.unpaid),
      outstandingDebts: r2(data.outstanding), notes: data.notes, recordedBy: context.user.id, recordedAt: new Date().toISOString(),
    };
    if (data.id) await zite.dailyRecords.update({ id: data.id, record });
    else await zite.dailyRecords.create({ record });
    return { ok: true };
  });

export const deleteDailyRecord = signedInFn({ method: 'POST', description: 'Deletes the record of one day. Sales and customer balances are not touched.' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    await assertFruit(context.user.id, 'daily', 'delete');
    await zite.dailyRecords.delete({ id: data.id });
    return { ok: true };
  });
