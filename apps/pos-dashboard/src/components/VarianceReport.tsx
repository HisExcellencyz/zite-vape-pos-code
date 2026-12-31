import type { ReactNode } from 'react';
import { cn } from '@project/components/lib/utils';
import { kes, qty } from '../lib/format';
import { signedKes, type VarianceRow } from '../lib/variance';
import SortTable, { type Col } from './SortTable';

const tone = (n: number) => (n < 0 ? 'text-destructive' : n > 0 ? 'text-good' : 'text-muted-foreground');
const COLS: Col<VarianceRow>[] = [
  { key: 'product', label: 'Product', show: (r) => <b>{r.product}</b> },
  { key: 'variance', label: 'Variance', num: true, show: (r) => <b className={tone(r.variance)}>{r.variance > 0 ? '+' : r.variance < 0 ? '−' : ''}{qty(Math.abs(r.variance))}</b> },
  { key: 'value', label: 'Value', num: true, show: (r) => <b className={tone(r.value)}>{r.value ? signedKes(r.value) : kes(0)}</b> },
  { key: 'expected', label: 'Expected', num: true, show: (r) => qty(r.expected, r.unit) },
  { key: 'counted', label: 'Counted', num: true, show: (r) => qty(r.counted, r.unit) },
  { key: 'pct', label: 'Variance %', num: true, show: (r) => <span className={tone(r.variance)}>{r.expected ? `${r.pct > 0 ? '+' : ''}${r.pct.toFixed(1)}%` : r.counted ? 'New' : '0%'}</span> },
];

/** Expected against counted for each product, with what is missing and what is extra at cost price. */
export default function VarianceReport({ rows, children }: { rows: VarianceRow[]; children?: ReactNode }) {
  const short = rows.filter((r) => r.value < 0).reduce((a, r) => a + r.value, 0), extra = rows.filter((r) => r.value > 0).reduce((a, r) => a + r.value, 0);
  const tiles: [string, string, number][] = [['Missing', signedKes(short), short], ['Extra', signedKes(extra), extra], ['Net variance', signedKes(short + extra), short + extra]];
  const matched = rows.filter((r) => r.variance === 0).length;
  return (
    <div className="min-w-0 space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {tiles.map(([label, value, n]) => <div key={label} className="rounded-xl border bg-card p-2.5"><p className="text-[11px] font-bold uppercase text-muted-foreground">{label}</p><p className={cn('mt-0.5 break-words font-display text-base font-semibold sm:text-lg', tone(n))}>{n ? value : kes(0)}</p></div>)}
      </div>
      <p className="text-xs text-muted-foreground">{matched} of {rows.length} product{rows.length === 1 ? '' : 's'} matched. Values are at cost price.</p>
      <SortTable rows={rows} cols={COLS} start={{ key: 'value', dir: 1 }} />
      {children}
    </div>
  );
}
