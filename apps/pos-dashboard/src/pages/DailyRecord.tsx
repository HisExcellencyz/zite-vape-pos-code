import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Skeleton } from '@project/components/ui/skeleton';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@project/components/ui/alert-dialog';
import { deleteDailyRecord, type DailyRow } from '../functions/dailyRecords.functions';
import { ActionButton, EmptyState, PageHeader, StatCard, CompFreeze, PhoneFreeze } from '../components/Common';
import { CustomersIcon, DailyIcon, ExpensesIcon, RevenueIcon, ValueIcon } from '../components/AppIcons';
import DailyDialog from '../components/DailyDialog';
import ImportExport from '../components/ImportExport';
import SortTable, { type Col } from '../components/SortTable';
import { useAccess } from '../lib/access';
import { dailyQuery } from '../lib/queries';
import { errMsg, fmtDate, kes, toDateStr } from '../lib/format';

const back = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return toDateStr(d); };
const RANGES: [string, () => string][] = [['7 days', () => back(6)], ['This month', () => `${toDateStr(new Date()).slice(0, 8)}01`], ['30 days', () => back(29)], ['All', () => '']];
const dayName = (d: string) => fmtDate(`${d}T12:00:00`);

export default function DailyRecord() {
  const qc = useQueryClient();
  const { can } = useAccess();
  const query = useQuery(dailyQuery);
  useEffect(() => { if (query.error) toast.error(errMsg(query.error)); }, [query.error]);
  const all = query.data?.records ?? null;
  const [range, setRange] = useState(2);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<DailyRow | null>(null);
  const [removing, setRemoving] = useState<DailyRow | null>(null);
  const from = RANGES[range][1]();
  const rows = (all ?? []).filter((r) => r.day >= from);
  const sum = (k: 'collection' | 'expenses' | 'debtsPaid' | 'unpaid' | 'inHand') => rows.reduce((a, r) => a + r[k], 0);
  const latest = rows[0];
  const missingToday = !!all && !all.some((r) => r.day === toDateStr(new Date()));
  const edit = (r: DailyRow | null) => { setEditing(r); setOpen(true); };
  const load = () => qc.invalidateQueries({ queryKey: ['daily'] });
  const remove = async () => {
    if (!removing) return;
    try { await deleteDailyRecord({ data: { id: removing.id } }); toast.success(`${dayName(removing.day)} deleted`); load(); } catch (e) { toast.error(errMsg(e)); }
  };

  const cols: Col<DailyRow>[] = [
    { key: 'day', label: 'Day', show: (r) => <span title={`Recorded by ${r.recordedBy}`}><b>{dayName(r.day)}</b>{r.notes && <span className="block max-w-[14rem] truncate text-xs text-muted-foreground">{r.notes}</span>}</span> },
    { key: 'collection', label: 'Collection', num: true, show: (r) => kes(r.collection) },
    { key: 'expenses', label: 'Expenses', num: true, show: (r) => kes(r.expenses) },
    { key: 'debtsPaid', label: 'Debts paid', num: true, show: (r) => kes(r.debtsPaid) },
    { key: 'inHand', label: 'Cash in hand', num: true, show: (r) => <b className={r.inHand < 0 ? 'text-destructive' : 'text-primary'}>{kes(r.inHand)}</b> },
    { key: 'unpaid', label: 'Unpaid', num: true, show: (r) => kes(r.unpaid) },
    { key: 'outstanding', label: 'Outstanding debts', num: true, show: (r) => <b>{kes(r.outstanding)}</b> },
    ...(can('daily', 'edit') || can('daily', 'delete') ? [{
      key: 'id' as const, label: '', show: (r: DailyRow) => (
        <span className="flex justify-end">
          {can('daily', 'edit') && <Button size="icon" variant="ghost" className="h-8 w-8" aria-label={`Edit ${dayName(r.day)}`} title="Edit" onClick={() => edit(r)}><Pencil className="h-4 w-4" /></Button>}
          {can('daily', 'delete') && <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" aria-label={`Delete ${dayName(r.day)}`} title="Delete" onClick={() => setRemoving(r)}><Trash2 className="h-4 w-4" /></Button>}
        </span>
      ),
    }] : []),
  ];

  return (
    <div>
      <PageHeader subtitle="The day’s money, typed by hand"
        actions={<>
          <ImportExport entity="Daily Records" headers={['Day', 'Collection', 'Expenses', 'Debts Paid', 'Cash in Hand', 'Unpaid', 'Outstanding Debts', 'Notes', 'Recorded By']}
            getRows={() => rows.map((r) => [r.day, r.collection, r.expenses, r.debtsPaid, r.inHand, r.unpaid, r.outstanding, r.notes, r.recordedBy])} />
          {can('daily', 'create') && <ActionButton icon={Plus} label="Record a Day" short="Record" onClick={() => edit(null)} />}
        </>} />

      <CompFreeze><PhoneFreeze kind="dates">
      <div className="mb-4 flex flex-wrap gap-2">
        {RANGES.map(([label], i) => <Button key={label} size="sm" variant={range === i ? 'default' : 'outline'} onClick={() => setRange(i)}>{label}</Button>)}
      </div>
      </PhoneFreeze></CompFreeze>

      <CompFreeze>
      <div className="tiles mb-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {all ? (<>
          <StatCard icon={ValueIcon} tone="primary" label="Cash in hand" value={kes(sum('inHand'))} hint="Collection + debts paid − expenses" />
          <StatCard icon={RevenueIcon} label="Collection" value={kes(sum('collection'))} hint={`${rows.length} day${rows.length === 1 ? '' : 's'} recorded`} />
          <StatCard icon={ExpensesIcon} label="Expenses" value={kes(sum('expenses'))} />
          <StatCard icon={DailyIcon} label="Debts paid" value={kes(sum('debtsPaid'))} hint={`Unpaid sales ${kes(sum('unpaid'))}`} />
          <StatCard icon={CustomersIcon} tone={latest && latest.outstanding > 0 ? 'danger' : 'default'} label="Outstanding debts" value={latest ? kes(latest.outstanding) : '—'} hint={latest ? `On ${dayName(latest.day)}` : undefined} />
        </>) : [0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
      </div>
      </CompFreeze>

      {missingToday && can('daily', 'create') && (
        <button className="mb-4 flex w-full items-center gap-3 rounded-2xl border border-dashed bg-card p-3 text-left text-sm" onClick={() => edit(null)}>
          <DailyIcon className="h-5 w-5 shrink-0 text-primary" /><span><b>Today is not recorded yet.</b> Tap here to enter the day’s money.</span>
        </button>
      )}

      {!all ? <Skeleton className="h-40 rounded-2xl" /> : !rows.length ? (
        <div className="rounded-2xl border bg-card"><EmptyState icon={<DailyIcon className="h-8 w-8" />} title={all.length ? 'Nothing recorded in these days' : 'No days recorded yet'} text="Record each day’s collection, expenses, debts paid, unpaid sales and outstanding debts." /></div>
      ) : (
        <SortTable rows={rows} cols={cols} start={{ key: 'day', dir: -1 }}
          foot={['Total', kes(sum('collection')), kes(sum('expenses')), kes(sum('debtsPaid')), kes(sum('inHand')), kes(sum('unpaid')), '', ...(cols.length > 7 ? [''] : [])]} />
      )}

      <DailyDialog open={open} record={editing} records={all ?? []} onClose={() => setOpen(false)} onSaved={load} onOpenRecord={setEditing} />
      <AlertDialog open={!!removing} onOpenChange={(o) => !o && setRemoving(null)}>
        <AlertDialogContent className="w-[calc(100%-2rem)] rounded-2xl">
          <AlertDialogHeader><AlertDialogTitle>Delete {removing && dayName(removing.day)}?</AlertDialogTitle>
            <AlertDialogDescription>Only this day’s typed figures are deleted. Sales and customer balances stay as they are.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Keep it</AlertDialogCancel><AlertDialogAction onClick={remove}>Delete</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
