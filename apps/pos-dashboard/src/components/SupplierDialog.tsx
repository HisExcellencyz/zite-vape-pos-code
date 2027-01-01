import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Textarea } from '@project/components/ui/textarea';
import { saveSupplier, type SupplierRow } from '../functions/suppliers.functions';
import { errMsg } from '../lib/format';

const EMPTY = { supplierName: '', phone: '', notes: '' };

export default function SupplierDialog({ open, supplier, onClose, onSaved }: { open: boolean; supplier?: SupplierRow; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) setF(supplier ? { supplierName: supplier.supplierName, phone: supplier.phone, notes: supplier.notes } : EMPTY); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async () => {
    if (!f.supplierName.trim()) return toast.error('Enter the supplier’s name');
    setBusy(true);
    try {
      await saveSupplier({ data: { id: supplier?.id, ...f } });
      toast.success(supplier ? 'Supplier updated' : 'Supplier added');
      onSaved(); onClose();
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="w-[calc(100%-1rem)] rounded-2xl sm:max-w-md">
        <DialogHeader><DialogTitle>{supplier ? 'Edit supplier' : 'Add supplier'}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1"><Label htmlFor="s-name">Supplier name</Label><Input id="s-name" value={f.supplierName} onChange={(e) => setF({ ...f, supplierName: e.target.value })} placeholder="e.g. Wakulima Market" /></div>
          <div className="space-y-1"><Label htmlFor="s-phone">Phone (optional)</Label><Input id="s-phone" type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
          <div className="space-y-1"><Label htmlFor="s-notes">Notes (optional)</Label><Textarea id="s-notes" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} placeholder="e.g. till number" /></div>
        </div>
        <DialogFooter className="flex-row gap-2">
          <Button variant="outline" className="flex-1 sm:flex-none" onClick={onClose}>Cancel</Button>
          <Button className="flex-1 sm:flex-none" onClick={submit} disabled={busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
