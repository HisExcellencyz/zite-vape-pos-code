import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { recordPayment } from '../functions/recordPayment.functions';
import { type GetCustomersOutputType } from '../functions/getCustomers.functions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@project/components/ui/dialog';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { toast } from 'sonner';
import { errMsg, kes } from '../lib/format';

type Customer = GetCustomersOutputType['customers'][0];

export default function PaymentDialog({ customer, onClose, onSaved }: { customer: Customer | null; onClose: () => void; onSaved: () => void }) {
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<'Cash' | 'Mobile Payment'>('Cash');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (customer) { setAmount(''); setError(''); setMethod('Cash'); } }, [customer]);

  const submit = async () => {
    if (!customer) return;
    const a = Number(amount);
    if (!(a > 0)) return setError('Enter an amount above 0');
    if (a > customer.outstandingDebt + 0.001) return setError(`Can't exceed ${kes(customer.outstandingDebt)} owed`);
    setBusy(true);
    try {
      const r = await recordPayment({ data: { customerId: customer.id, amount: a, method } });
      toast.success(`Payment recorded · ${kes(r.outstandingDebt)} remaining`);
      onSaved(); onClose();
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <Dialog open={!!customer} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader><DialogTitle>Record payment</DialogTitle></DialogHeader>
        {customer && <p className="text-sm text-muted-foreground">{customer.customerName} owes <b className="text-foreground">{kes(customer.outstandingDebt)}</b></p>}
        <div className="space-y-3">
          <div className="space-y-1"><Label>Amount (KES)</Label>
            <div className="flex gap-2"><Input type="number" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} />
              <Button variant="outline" onClick={() => setAmount(String(customer?.outstandingDebt ?? ''))}>Full</Button></div></div>
          <div className="grid grid-cols-2 gap-2">
            {(['Cash', 'Mobile Payment'] as const).map((m) => <Button key={m} variant={method === m ? 'default' : 'outline'} onClick={() => setMethod(m)}>{m}</Button>)}
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save payment</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
