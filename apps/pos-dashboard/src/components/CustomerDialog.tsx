import { useEffect, useState } from 'react';
import { z } from 'zod/v3';
import { Loader2 } from 'lucide-react';
import { saveCustomer } from '../functions/saveCustomer.functions';
import { type GetCustomersOutputType } from '../functions/getCustomers.functions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@project/components/ui/dialog';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Textarea } from '@project/components/ui/textarea';
import { toast } from 'sonner';
import { errMsg } from '../lib/format';

type Customer = GetCustomersOutputType['customers'][0];
const schema = z.object({
  customerName: z.string().trim().min(1, 'Name is required'),
  phoneNumber: z.string().trim().regex(/^[+\d\s-]{9,15}$/, 'Enter a valid phone number'),
  creditLimit: z.number({ invalid_type_error: 'Enter a number' }).min(0, 'Must be 0 or more'),
  notes: z.string(),
});

export default function CustomerDialog({ open, customer, onClose, onSaved }: { open: boolean; customer?: Customer; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState({ customerName: '', phoneNumber: '', creditLimit: '5000', notes: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setF(customer ? { customerName: customer.customerName, phoneNumber: customer.phoneNumber, creditLimit: String(customer.creditLimit), notes: customer.notes } : { customerName: '', phoneNumber: '', creditLimit: '5000', notes: '' });
  }, [open, customer]);

  const submit = async () => {
    const parsed = schema.safeParse({ ...f, creditLimit: f.creditLimit === '' ? NaN : Number(f.creditLimit) });
    if (!parsed.success) return setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
    setBusy(true);
    try {
      await saveCustomer({ data: { id: customer?.id, ...parsed.data } });
      toast.success(customer ? 'Customer updated' : 'Customer added');
      onSaved(); onClose();
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  const input = (k: 'customerName' | 'phoneNumber' | 'creditLimit', label: string, type = 'text') => (
    <div className="space-y-1"><Label>{label}</Label>
      <Input type={type} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
      {errors[k] && <p className="text-xs text-destructive">{errors[k]}</p>}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>{customer ? 'Edit customer' : 'Add customer'}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          {input('customerName', 'Customer name')}
          {input('phoneNumber', 'Phone number', 'tel')}
          {input('creditLimit', 'Credit limit (KES)', 'number')}
          <div className="space-y-1"><Label>Notes</Label><Textarea value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
