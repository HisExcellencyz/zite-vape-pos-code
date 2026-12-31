import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { ZitePdf } from 'zitejs/pdf';
import { assertFruit } from '../lib/fruitAccess.server';
import { fail } from '../lib/batches.server';
import { num, one } from '../lib/server';
import { signedKes, varianceRows } from '../lib/variance';
import { kes, qty } from '../lib/format';
import { renderDailyReportHtml } from '@project/components/report/dailyHtml';
import type { CountLine } from './stockTake.functions';

export const downloadVariance = signedInFn({ method: 'POST', description: 'Builds the variance report of one stock check as a PDF: expected against counted for each product' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    await assertFruit(context.user.id, 'stocktake', 'view');
    const take = await zite.stockTakes.findOne({ id: data.id });
    if (!take) throw fail('This stock check no longer exists.');
    let lines: CountLine[] = [];
    try { lines = JSON.parse(take.countsJson || '[]'); } catch {}
    const rows = varianceRows(lines).sort((a, b) => a.value - b.value);
    const { records: users } = await zite.auth.findAllUsers({ limit: 200 });
    const by = users.find((u) => u.id === one(take.countedBy));
    const add = (list: typeof rows) => list.reduce((a, r) => a + r.value, 0);
    const short = add(rows.filter((r) => r.value < 0)), extra = add(rows.filter((r) => r.value > 0));
    const day = new Date(new Date(take.countedAt ?? Date.now()).getTime() + 3 * 3600000).toISOString().slice(0, 10);
    const tone = (n: number) => (n < 0 ? 'neg' as const : 'pos' as const);
    const html = renderDailyReportHtml({
      business: 'Sayari Matunda', subtitle: `Variance report · Stock check #${num(take.stockTakeNumber)}${by ? ` · counted by ${by.name || by.email}` : ''}`, from: day, to: day,
      days: [{
        date: day,
        summary: [
          { label: 'Missing', value: short ? signedKes(short) : kes(0), tone: tone(short) }, { label: 'Extra', value: extra ? signedKes(extra) : kes(0) },
          { label: 'Net variance', value: short + extra ? signedKes(short + extra) : kes(0), tone: tone(short + extra) }, { label: 'Products matched', value: `${rows.filter((r) => !r.variance).length} of ${rows.length}` },
        ],
        sections: [{
          title: 'Expected against counted', note: take.notes || undefined, columns: ['Product', 'Expected', 'Counted', 'Variance', 'Variance %', 'Value at cost'], numeric: [1, 2, 3, 4, 5],
          rows: rows.map((r) => [r.product, qty(r.expected, r.unit), qty(r.counted, r.unit), `${r.variance > 0 ? '+' : ''}${qty(r.variance)}`, r.expected ? `${r.pct.toFixed(1)}%` : r.counted ? 'New' : '0%', r.value ? signedKes(r.value) : kes(0)]),
          total: short + extra ? signedKes(short + extra) : kes(0),
        }],
      }],
    });
    const { url } = await ZitePdf.renderHtml({ html, filename: `sayari-variance-report-${num(take.stockTakeNumber)}-${day}.pdf` });
    return { url };
  });
