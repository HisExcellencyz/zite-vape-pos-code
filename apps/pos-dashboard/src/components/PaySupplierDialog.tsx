import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { paySupplier, type BillRow, type SupplierRow } from '../functions/suppliers.functions';
import { errMsg, kes } from '../lib/format';

/** One bill, or everything the supplier is owed. */
export type Paying = { supplier: SupplierRow; bill?: BillRow };
const METHODS = ['Cash', 'Mobile Payment', 'Bank Transfer'] as const;
export type PayMethod = typeof METHODS[number];

export const MethodPicker = ({ value, onChange }: { value: PayMethod; onChange: (m: PayMethod) => void }) => (
  <div className="grid grid-cols-3 gap-2">
    {METHODS.map((m) => <Button key={m} type="button" size="sm" className="h-10 whitespace-normal px-1 text-xs leading-tight" aria-pressed={value === m} variant={value === m ? 'default' : 'outline'} onClick={() => onChange(m)}>{m}</Button>)}
  </div>
);

export default function PaySupplierDialog({ paying, onClose, onSaved }: { paying: Paying | null; onClose: () => void; onSaved: () => void }) {
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PayMethod>('Cash');
  const [busy, setBusy] = useState(false);
  const owed = paying ? paying.bill?.balance ?? paying.supplier.owed : 0;
  useEffect(() => { if (paying) { setAmount(String(owed)); setMethod('Cash'); } }, [paying]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async () => {
    if (!paying) return;
    const a = Number(amount.replace(/[,\s]/g, ''));
    if (!(a > 0)) return toast.error('Enter an amount above 0');
    if (a > owed) return toast.error(`Only ${kes(owed)} is owed`);
    setBusy(true);
    try {
      const r = await paySupplier({ data: { supplierId: paying.supplier.id, billId: paying.bill?.id, amount: a, method } });
      toast.success(r.owed > 0 ? `Payment saved. ${kes(r.owed)} still owed.` : 'Payment saved. Fully paid.');
      onSaved(); onClose();
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <Dialog open={!!paying} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="w-[calc(100%-1rem)] rounded-2xl sm:max-w-sm">
        <DialogHeader><DialogTitle>Pay {paying?.supplier.supplierName}</DialogTitle>
          <DialogDescription>{paying?.bill ? `Bill #${paying.bill.number}: ${kes(owed)} owed` : `${kes(owed)} owed. The oldest bills are paid first.`}</DialogDescription></DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1"><Label htmlFor="pay-amount">Amount (KES)</Label>
            <div className="flex gap-2"><Input id="pay-amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /><Button variant="outline" onClick={() => setAmount(String(owed))}>Full</Button></div></div>
          <MethodPicker value={method} onChange={setMethod} />
        </div>
        <DialogFooter className="flex-row gap-2">
          <Button variant="outline" className="flex-1 sm:flex-none" onClick={onClose}>Cancel</Button>
          <Button className="flex-1 sm:flex-none" onClick={submit} disabled={busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save payment</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
