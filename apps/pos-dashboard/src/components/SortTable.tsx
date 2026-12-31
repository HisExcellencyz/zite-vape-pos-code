import type { ReactNode } from 'react';
import { useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { bySort, type Sort } from './Common';

/** No label = a column of buttons, which doesn't sort. `num` = right-aligned. */
export type Col<T> = { key: keyof T & string; label: string; num?: boolean; show: (row: T) => ReactNode; className?: string };

/** A table whose headers sort it. It scrolls sideways inside its own box, so it never widens the page. */
export default function SortTable<T extends { id: string }>({ rows, cols, start, foot, onRow }: { rows: T[]; cols: Col<T>[]; start: Sort<keyof T & string>; foot?: ReactNode[]; onRow?: (row: T) => void }) {
  const [sort, setSort] = useState(start);
  const pad = 'whitespace-nowrap px-3 py-2.5';
  return (
    <div className="max-w-full overflow-x-auto rounded-2xl border bg-card shadow-sm">
      <table className="w-full text-sm">
        <thead className="border-b bg-secondary/60 text-xs text-muted-foreground">
          <tr>
            {cols.map((c) => {
              const on = sort.key === c.key, Icon = !on ? ArrowUpDown : sort.dir === 1 ? ArrowUp : ArrowDown;
              if (!c.label) return <th key={c.key} className={pad} />;
              return (
                <th key={c.key} className={pad} aria-sort={on ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
                  <button type="button" className={cn('flex w-full items-center gap-1 font-bold', c.num && 'justify-end', on && 'text-foreground')} onClick={() => setSort({ key: c.key, dir: on ? (-sort.dir as 1 | -1) : c.num ? -1 : 1 })}>
                    {c.label}<Icon className={cn('h-3 w-3 shrink-0', !on && 'opacity-40')} />
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y">
          {[...rows].sort(bySort<T, keyof T & string>(sort)).map((r) => (
            <tr key={r.id} className={cn(onRow && 'cursor-pointer hover:bg-secondary/40')} onClick={onRow && (() => onRow(r))}>
              {cols.map((c) => <td key={c.key} className={cn(pad, c.num && 'text-right tabular-nums', c.className)}>{c.show(r)}</td>)}
            </tr>
          ))}
        </tbody>
        {foot && <tfoot className="border-t-2 bg-secondary/40 font-bold"><tr>{foot.map((f, i) => <td key={i} className={cn(pad, cols[i]?.num && 'text-right tabular-nums')}>{f}</td>)}</tr></tfoot>}
      </table>
    </div>
  );
}
