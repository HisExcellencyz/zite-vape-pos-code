import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Skeleton } from '@project/components/ui/skeleton';
import type { DailyRow } from '../functions/dailyRecords.functions';
import { ActionButton, EmptyState, PageHeader, StatCard, CompFreeze, PhoneFreeze } from '../components/Common';
import { DailyIcon, ExpensesIcon, RevenueIcon, ValueIcon } from '../components/AppIcons';
import DailyDialog from '../components/DailyDialog';
import ImportExport from '../components/ImportExport';
import SortTable, { type Col } from '../components/SortTable';
import { useAccess } from '../lib/access';
import { dailyQuery } from '../lib/queries';
import { errMsg, fmtDate, kes, toDateStr } from '../lib/format';

const back = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return toDateStr(d); };
const RANGES: [string, () => string][] = [['7 days', () => back(6)], ['This month', () => `${toDateStr(new Date()).slice(0, 8)}01`], ['30 days', () => back(29)], ['All', () => '']];
const dayName = (d: string) => fmtDate(`${d}T12:00:00`);
type Row = DailyRow & { share: number };
const pct = (n: number) => `${n.toFixed(1)}%`;

/** What was spent each day. The figures are those of the Daily Record, so both tabs always agree. */
export default function Expenses() {
  const qc = useQueryClient();
  const { can } = useAccess();
  const query = useQuery(dailyQuery);
  useEffect(() => { if (query.error) toast.error(errMsg(query.error)); }, [query.error]);
  const all = query.data?.records ?? null;
  const [range, setRange] = useState(2);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<DailyRow | null>(null);
  const from = RANGES[range][1]();
  const rows: Row[] = (all ?? []).filter((r) => r.day >= from && r.expenses > 0).map((r) => ({ ...r, share: r.collection ? (r.expenses / r.collection) * 100 : 0 }));
  const spent = rows.reduce((a, r) => a + r.expenses, 0);
  const collected = (all ?? []).filter((r) => r.day >= from).reduce((a, r) => a + r.collection, 0);
  const top = rows.reduce<Row | null>((a, r) => (!a || r.expenses > a.expenses ? r : a), null);
  const edit = (r: DailyRow | null) => { setEditing(r); setOpen(true); };

  const cols: Col<Row>[] = [
    { key: 'day', label: 'Day', show: (r) => <b>{dayName(r.day)}</b> },
    { key: 'expenses', label: 'Expenses', num: true, show: (r) => <b className="text-primary">{kes(r.expenses)}</b> },
    { key: 'collection', label: 'Collection', num: true, show: (r) => kes(r.collection) },
    { key: 'share', label: 'Share of collection', num: true, show: (r) => (r.collection ? pct(r.share) : '—') },
    { key: 'notes', label: 'Notes', show: (r) => <span className="block max-w-[18rem] truncate" title={r.notes}>{r.notes || '—'}</span> },
    { key: 'recordedBy', label: 'Recorded by', show: (r) => r.recordedBy },
    ...(can('daily', 'edit') ? [{
      key: 'id' as const, label: '', show: (r: Row) => <span className="flex justify-end"><Button size="icon" variant="ghost" className="h-8 w-8" aria-label={`Edit ${dayName(r.day)}`} title="Edit" onClick={() => edit(r)}><Pencil className="h-4 w-4" /></Button></span>,
    }] : []),
  ];

  return (
    <div>
      <PageHeader subtitle="What was spent each day, from the Daily Record"
        actions={<>
          <ImportExport entity="Expenses" headers={['Day', 'Expenses', 'Collection', 'Share of Collection %', 'Notes', 'Recorded By']}
            getRows={() => rows.map((r) => [r.day, r.expenses, r.collection, r.collection ? Number(r.share.toFixed(1)) : '', r.notes, r.recordedBy])} />
          {can('daily', 'create') && <ActionButton icon={Plus} label="Add Expenses" short="Add" onClick={() => edit(null)} />}
        </>} />

      <CompFreeze><PhoneFreeze kind="dates">
      <div className="mb-4 flex flex-wrap gap-2">
        {RANGES.map(([label], i) => <Button key={label} size="sm" variant={range === i ? 'default' : 'outline'} onClick={() => setRange(i)}>{label}</Button>)}
      </div>
      </PhoneFreeze></CompFreeze>

      <CompFreeze>
      <div className="tiles mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {all ? (<>
          <StatCard icon={ExpensesIcon} tone="primary" label="Expenses" value={kes(spent)} hint={`${rows.length} day${rows.length === 1 ? '' : 's'} with expenses`} />
          <StatCard icon={ValueIcon} label="Average a day" value={kes(rows.length ? spent / rows.length : 0)} />
          <StatCard icon={DailyIcon} label="Highest day" value={top ? kes(top.expenses) : '—'} hint={top ? dayName(top.day) : undefined} />
          <StatCard icon={RevenueIcon} label="Share of collection" value={collected ? pct((spent / collected) * 100) : '—'} hint={`Collection ${kes(collected)}`} />
        </>) : [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
      </div>
      </CompFreeze>

      {!all ? <Skeleton className="h-40 rounded-2xl" /> : !rows.length ? (
        <div className="rounded-2xl border bg-card"><EmptyState icon={<ExpensesIcon className="h-8 w-8" />} title="No expenses in these days" text="Record a day and type what was spent. It shows here and in the Daily Record." /></div>
      ) : (
        <SortTable rows={rows} cols={cols} start={{ key: 'day', dir: -1 }}
          foot={['Total', kes(spent), kes(rows.reduce((a, r) => a + r.collection, 0)), '', '', '', ...(cols.length > 6 ? [''] : [])]} />
      )}

      <DailyDialog open={open} record={editing} records={all ?? []} onClose={() => setOpen(false)} onSaved={() => qc.invalidateQueries({ queryKey: ['daily'] })} onOpenRecord={setEditing} />
    </div>
  );
}
