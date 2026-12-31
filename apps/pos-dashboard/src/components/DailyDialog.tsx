import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Wand2 } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { Button } from '@project/components/ui/button';
import { DatePicker } from '@project/components/ui/date-picker';
import { Input } from '@project/components/ui/input';
import { getDayFigures, saveDailyRecord, type DailyRow } from '../functions/dailyRecords.functions';
import { errMsg, fmtDate, kes, toDateStr } from '../lib/format';

type Key = 'collection' | 'expenses' | 'debtsPaid' | 'unpaid' | 'outstanding';
const BOXES: [Key, string, string][] = [
  ['collection', 'Collection', 'Money received from the day’s sales'],
  ['expenses', 'Expenses', 'Money spent that day'],
  ['debtsPaid', 'Debts paid', 'Money received for earlier debts'],
  ['unpaid', 'Unpaid', 'Sold that day but not paid yet'],
  ['outstanding', 'Outstanding debts', 'All that customers still owe'],
];
const EMPTY: Record<Key, string> = { collection: '', expenses: '', debtsPaid: '', unpaid: '', outstanding: '' };
/** "12,500" and "12 500" are read as 12500. An empty box is 0. */
const read = (s: string) => (s.trim() === '' ? 0 : Number(s.replace(/[,\s]/g, '')));
const r2 = (n: number) => Math.round(n * 100) / 100;

/** The day's money, typed by hand. The app's own figures are shown beside each box. */
export default function DailyDialog({ open, record, records, onClose, onSaved, onOpenRecord }: { open: boolean; record: DailyRow | null; records: DailyRow[]; onClose: () => void; onSaved: () => void; onOpenRecord: (r: DailyRow) => void }) {
  const [day, setDay] = useState(() => new Date());
  const [v, setV] = useState(EMPTY);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  // Until someone types it, the outstanding total follows the other boxes.
  const [typedOut, setTypedOut] = useState(false);
  useEffect(() => {
    if (!open) return;
    setDay(record ? new Date(`${record.day}T12:00:00`) : new Date());
    setV(record ? (Object.fromEntries(BOXES.map(([k]) => [k, String(record[k])])) as Record<Key, string>) : EMPTY);
    setNotes(record?.notes ?? ''); setTypedOut(!!record);
  }, [open, record]);

  const d = toDateStr(day);
  const app = useQuery({ queryKey: ['daily', 'figures', d], queryFn: () => getDayFigures({ data: { day: d } }), enabled: open }).data;
  const taken = records.find((r) => r.day === d && r.id !== record?.id);
  const outstanding = (x: Record<Key, string>) => app?.previous ? Math.max(0, r2(app.previous.outstanding + (read(x.unpaid) || 0) - (read(x.debtsPaid) || 0))) : app?.owedNow ?? 0;
  const shown = typedOut || !app ? v.outstanding : String(outstanding(v));
  const suggest: Record<Key, number | null> = { collection: app?.collection ?? null, expenses: null, debtsPaid: app?.debtsPaid ?? null, unpaid: app?.unpaid ?? null, outstanding: app ? outstanding(v) : null };
  const set = (k: Key, s: string) => { if (k === 'outstanding') setTypedOut(true); setV((x) => ({ ...x, [k]: s })); };
  const fill = () => { if (!app) return; setTypedOut(false); setV((x) => ({ ...x, collection: String(app.collection), debtsPaid: String(app.debtsPaid), unpaid: String(app.unpaid) })); };
  const inHand = (read(v.collection) || 0) + (read(v.debtsPaid) || 0) - (read(v.expenses) || 0);

  const submit = async () => {
    const all = { ...v, outstanding: shown };
    const wrong = BOXES.find(([k]) => !(read(all[k]) >= 0));
    if (wrong) return toast.error(`${wrong[1]}: enter an amount like 12500`);
    if (!BOXES.some(([k]) => all[k].trim() !== '')) return toast.error('Enter at least one amount');
    setBusy(true);
    try {
      await saveDailyRecord({ data: { ...(record ? { id: record.id } : {}), day: d, collection: read(all.collection), expenses: read(all.expenses), debtsPaid: read(all.debtsPaid), unpaid: read(all.unpaid), outstanding: read(all.outstanding), notes } });
      toast.success(`${fmtDate(`${d}T12:00:00`)} saved`);
      onSaved(); onClose();
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-1rem)] overflow-y-auto rounded-2xl p-4 sm:max-w-lg sm:p-6">
        <DialogHeader><DialogTitle>{record ? 'Edit day' : 'Record a day'}</DialogTitle>
          <DialogDescription>Type the day’s money. This does not change sales or what customers owe in the app.</DialogDescription></DialogHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <DatePicker value={day} onChange={(x) => x && setDay(x)} placeholder="Choose the day" />
          <Button size="sm" variant="outline" disabled={!app} onClick={fill}><Wand2 className="mr-1.5 h-4 w-4" />Use app figures</Button>
        </div>
        {taken && <p className="flex items-center justify-between gap-2 rounded-xl bg-secondary p-3 text-sm">This day already has a record.<Button size="sm" onClick={() => onOpenRecord(taken)}>Open it</Button></p>}
        <div className="divide-y rounded-2xl border">
          {BOXES.map(([k, label, hint]) => {
            const value = k === 'outstanding' ? shown : v[k];
            const s = suggest[k];
            return (
              <label key={k} className="flex items-center gap-3 p-3">
                <span className="min-w-0 flex-1"><b className="block text-sm">{label}</b><span className="block text-xs text-muted-foreground">{hint}</span>
                  {s !== null && read(value) !== s && <button type="button" className="mt-0.5 text-xs font-semibold text-primary underline-offset-2 hover:underline" onClick={(e) => { e.preventDefault(); if (k === 'outstanding') setTypedOut(false); else set(k, String(s)); }}>App: {kes(s)}</button>}</span>
                <Input className="w-32 text-right text-base font-bold sm:w-40" inputMode="decimal" placeholder="KES 0" aria-label={label} value={value} onChange={(e) => set(k, e.target.value)} />
              </label>
            );
          })}
        </div>
        {app?.previous && !typedOut && <p className="text-xs text-muted-foreground">Outstanding = {kes(app.previous.outstanding)} on {fmtDate(`${app.previous.day}T12:00:00`)}, plus unpaid, minus debts paid. You can type over it.</p>}
        <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes (optional), e.g. what the expenses were for" aria-label="Notes" />
        <DialogFooter className="flex-row items-center justify-between gap-2 sm:justify-between">
          <div><p className="text-xs text-muted-foreground">Cash in hand</p><p className={`font-display text-2xl font-semibold ${inHand < 0 ? 'text-destructive' : ''}`}>{kes(r2(inHand))}</p></div>
          <Button size="lg" onClick={submit} disabled={busy || !!taken}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save day</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
