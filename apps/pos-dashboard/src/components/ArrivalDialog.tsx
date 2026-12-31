import { useEffect, useState } from 'react';
import { Check, CircleSlash, Clock, Loader2, Scale } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { cn } from '@project/components/lib/utils';
import { confirmArrival, type PurchaseRow } from '../functions/purchases.functions';
import { errMsg, parseQty, qty } from '../lib/format';

type Answer = 'all' | 'part' | 'none' | 'later';
const ANSWERS: [Answer, string, typeof Check, string][] = [
  ['all', 'Arrived', Check, 'bg-primary text-primary-foreground'],
  ['part', 'Part of it', Scale, 'bg-accent text-accent-foreground'],
  ['none', 'Did not arrive', CircleSlash, 'bg-destructive text-destructive-foreground'],
  ['later', 'Not yet', Clock, 'bg-muted-foreground text-background'],
];

/** Another team member says, item by item, what arrived. Items left on "Not yet" keep waiting. */
export default function ArrivalDialog({ purchase, onClose, onSaved }: { purchase: PurchaseRow | null; onClose: () => void; onSaved: () => void }) {
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [parts, setParts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { setAnswers({}); setParts({}); }, [purchase?.id]);
  const waiting = purchase?.items.filter((i) => i.status === 'Ordered') ?? [];
  const decided = waiting.filter((i) => (answers[i.id] ?? 'later') !== 'later');

  const submit = async () => {
    if (!purchase) return;
    const items: { batchId: string; quantity: number }[] = [];
    for (const i of decided) {
      const a = answers[i.id];
      const quantity = a === 'all' ? i.ordered : a === 'none' ? 0 : parseQty(parts[i.id]);
      if (a === 'part' && !(quantity > 0)) return toast.error(`Enter how much ${i.productName} arrived`);
      items.push({ batchId: i.id, quantity });
    }
    setBusy(true);
    try {
      const r = await confirmArrival({ data: { purchaseId: purchase.id, items } });
      toast.success(`${r.confirmed} item${r.confirmed === 1 ? '' : 's'} confirmed. Stock is updated.`);
      onSaved(); onClose();
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <Dialog open={!!purchase} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-1rem)] overflow-y-auto rounded-2xl p-4 sm:max-w-lg sm:p-6">
        <DialogHeader><DialogTitle>What arrived?</DialogTitle>
          <DialogDescription>{purchase && `Purchase order #${purchase.purchaseNumber} by ${purchase.createdBy}${purchase.supplierName ? ` from ${purchase.supplierName}` : ''}`}</DialogDescription></DialogHeader>
        {waiting.length > 1 && <Button variant="outline" onClick={() => setAnswers(Object.fromEntries(waiting.map((i) => [i.id, 'all'])))}><Check className="mr-2 h-4 w-4" />Everything arrived</Button>}
        <div className="space-y-3">
          {waiting.map((i) => {
            const a = answers[i.id] ?? 'later';
            return (
              <div key={i.id} className="space-y-2 rounded-2xl border p-3">
                <p className="flex justify-between gap-2"><b>{i.productName}</b><span className="shrink-0 text-sm text-muted-foreground">{qty(i.ordered, i.unitName)} ordered</span></p>
                <div className="grid grid-cols-4 gap-1.5">
                  {ANSWERS.map(([k, label, Icon, on]) => (
                    <button key={k} type="button" aria-pressed={a === k} onClick={() => setAnswers({ ...answers, [i.id]: k })}
                      className={cn('flex flex-col items-center gap-1 rounded-xl border px-1 py-2 text-[11px] font-semibold leading-tight transition', a === k ? cn('border-transparent shadow', on) : 'bg-card text-muted-foreground')}>
                      <Icon className="h-5 w-5" />{label}
                    </button>
                  ))}
                </div>
                {a === 'part' && <label className="flex items-center gap-2 text-sm">Arrived<Input autoFocus className="w-24" inputMode="decimal" value={parts[i.id] ?? ''} onChange={(e) => setParts({ ...parts, [i.id]: e.target.value })} />of {qty(i.ordered, i.unitName)}</label>}
              </div>
            );
          })}
        </div>
        <DialogFooter className="flex-row gap-2">
          <Button variant="outline" className="flex-1 sm:flex-none" onClick={onClose}>Close</Button>
          <Button className="flex-1 sm:flex-none" onClick={submit} disabled={busy || !decided.length}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Confirm {decided.length || ''} item{decided.length === 1 ? '' : 's'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
