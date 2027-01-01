import { useEffect, useState } from 'react';
import { HandCoins, Pencil, Plus, Trash2, Undo2 } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@project/components/ui/badge';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@project/components/ui/sheet';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@project/components/ui/alert-dialog';
import { addBill, deleteBill, deleteSupplier, undoPayment, type BillRow, type SupplierRow } from '../functions/suppliers.functions';
import type { Paying } from './PaySupplierDialog';
import SupplierDialog from './SupplierDialog';
import { useAccess } from '../lib/access';
import { errMsg, fmtDate, kes } from '../lib/format';

const state = (b: BillRow) => (b.balance > 0 ? (b.paid > 0 ? ['Part paid', 'bg-accent text-accent-foreground'] : ['Unpaid', 'bg-destructive text-destructive-foreground']) : b.balance < 0 ? ['Overpaid', 'bg-sky-400 text-black'] : b.amount ? ['Paid', 'bg-primary text-primary-foreground'] : ['Nothing due', 'bg-muted text-foreground']);
type Ask = { title: string; text: string; button: string; run: () => Promise<unknown>; done: string; close?: boolean };

/** One supplier: their details, what they are owed, and every bill with its payments. */
export default function SupplierSheet({ supplier: s, onClose, onChanged, onPay }: { supplier: SupplierRow | null; onClose: () => void; onChanged: () => void; onPay: (p: Paying) => void }) {
  const { can } = useAccess();
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [ask, setAsk] = useState<Ask | null>(null);
  useEffect(() => { setAdding(false); setAmount(''); setNotes(''); }, [s?.id]);

  const saveBill = async () => {
    const a = Number(amount.replace(/[,\s]/g, ''));
    if (!s || !(a > 0)) return toast.error('Enter the bill’s amount');
    setBusy(true);
    try { await addBill({ data: { supplierId: s.id, amount: a, notes } }); toast.success('Bill added'); setAdding(false); setAmount(''); setNotes(''); onChanged(); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  const go = async () => {
    if (!ask) return;
    try { await ask.run(); toast.success(ask.done); if (ask.close) onClose(); onChanged(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <Sheet open={!!s} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        {s && (<>
          <SheetHeader><SheetTitle className="font-display text-2xl">{s.supplierName}</SheetTitle></SheetHeader>
          {s.phone && <p className="text-sm text-muted-foreground">{s.phone}</p>}
          <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
            {([['Owed', s.owed], ['Billed', s.billed], ['Paid', s.paid]] as const).map(([k, v]) => <div key={k} className="rounded-lg bg-secondary p-3 text-secondary-foreground"><p className="text-xs">{k}</p><p className="break-words font-bold">{kes(v)}</p></div>)}
          </div>
          {s.owed < 0 && <p className="mt-2 text-sm">Paid {kes(-s.owed)} more than billed. It counts towards the next bills.</p>}
          {s.notes && <p className="mt-3 text-sm">{s.notes}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            {can('suppliers', 'edit') && <Button size="sm" disabled={s.owed <= 0} onClick={() => onPay({ supplier: s })}><HandCoins className="mr-2 h-4 w-4" />Pay</Button>}
            {can('suppliers', 'create') && <Button size="sm" variant="outline" onClick={() => setAdding(!adding)}><Plus className="mr-2 h-4 w-4" />Add bill</Button>}
            {can('suppliers', 'edit') && <Button size="sm" variant="outline" onClick={() => setEditing(true)}><Pencil className="mr-2 h-4 w-4" />Edit</Button>}
            {can('suppliers', 'delete') && <Button size="sm" variant="outline" className="text-destructive" onClick={() => setAsk({ title: `Delete ${s.supplierName}?`, text: 'Only a supplier with nothing owed and no open orders can be deleted. Past purchases stay.', button: 'Delete', run: () => deleteSupplier({ data: { id: s.id } }), done: 'Supplier deleted', close: true })}><Trash2 className="mr-2 h-4 w-4" />Delete</Button>}
          </div>
          {adding && (
            <div className="mt-3 space-y-2 rounded-2xl border p-3">
              <p className="text-sm">For a bill that did not come from a purchase order.</p>
              <Input inputMode="decimal" aria-label="Bill amount" placeholder="Amount (KES)" value={amount} onChange={(e) => setAmount(e.target.value)} />
              <Input aria-label="Bill notes" placeholder="What it is for (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
              <Button size="sm" disabled={busy} onClick={saveBill}>Save bill</Button>
            </div>
          )}
          <h3 className="mb-2 mt-6 text-lg font-semibold">Bills</h3>
          {!s.bills.length ? <p className="text-sm text-muted-foreground">No bills yet. The next purchase from this supplier adds one.</p> : (
            <div className="divide-y rounded-2xl border">
              {s.bills.map((b) => {
                const [label, tone] = state(b);
                return (
                  <div key={b.id} className="space-y-1.5 p-3 text-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0"><p className="font-semibold">{b.billOnly ? 'Bill' : 'Order'} #{b.number} <Badge className={tone}>{label}</Badge></p>
                        <p className="text-xs text-muted-foreground">{fmtDate(b.date)}{!b.billOnly && b.status !== 'Arrived' && ` · ${b.status}`}{b.courierFee > 0 && ` · with courier ${kes(b.courierFee)}`}</p>
                        {b.notes && <p className="text-xs">{b.notes}</p>}</div>
                      <div className="shrink-0 text-right"><p className="font-bold">{kes(b.amount)}</p>{b.paid > 0 && b.balance > 0 && <p className="text-xs text-muted-foreground">{kes(b.balance)} left</p>}</div>
                    </div>
                    {b.payments.map((p, i) => <p key={i} className="text-xs text-muted-foreground">Paid {kes(p.amount)} · {p.method} · {fmtDate(p.at)}{p.by && ` · ${p.by}`}</p>)}
                    <div className="flex flex-wrap gap-1">
                      {b.balance > 0 && can('suppliers', 'edit') && <Button size="sm" variant="outline" className="h-8" onClick={() => onPay({ supplier: s, bill: b })}>Pay this bill</Button>}
                      {b.payments.length > 0 && can('suppliers', 'delete') && <Button size="sm" variant="ghost" className="h-8" onClick={() => setAsk({ title: 'Undo the last payment?', text: `${kes(b.payments[b.payments.length - 1].amount)} goes back to being owed on #${b.number}.`, button: 'Undo payment', run: () => undoPayment({ data: { id: b.id } }), done: 'Payment undone' })}><Undo2 className="mr-1.5 h-4 w-4" />Undo payment</Button>}
                      {b.billOnly && !b.paid && can('suppliers', 'delete') && <Button size="sm" variant="ghost" className="h-8 text-destructive" onClick={() => setAsk({ title: `Delete bill #${b.number}?`, text: `${kes(b.amount)} will no longer be owed.`, button: 'Delete bill', run: () => deleteBill({ data: { id: b.id } }), done: 'Bill deleted' })}><Trash2 className="mr-1.5 h-4 w-4" />Delete bill</Button>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <SupplierDialog open={editing} supplier={s} onClose={() => setEditing(false)} onSaved={onChanged} />
          <AlertDialog open={!!ask} onOpenChange={(o) => !o && setAsk(null)}>
            <AlertDialogContent className="w-[calc(100%-2rem)] rounded-2xl">
              <AlertDialogHeader><AlertDialogTitle>{ask?.title}</AlertDialogTitle><AlertDialogDescription>{ask?.text}</AlertDialogDescription></AlertDialogHeader>
              <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={go}>{ask?.button}</AlertDialogAction></AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>)}
      </SheetContent>
    </Sheet>
  );
}
