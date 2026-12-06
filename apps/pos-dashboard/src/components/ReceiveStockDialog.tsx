import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { receiveStock } from '../functions/receiveStock.functions';
import { type GetCatalogOutputType } from '../functions/getCatalog.functions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@project/components/ui/dialog';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { toast } from 'sonner';
import { errMsg, kes, qty } from '../lib/format';

type Product = GetCatalogOutputType['products'][0];

export default function ReceiveStockDialog({ open, products, defaultProductId, onClose, onSaved }: {
  open: boolean; products: Product[]; defaultProductId?: string; onClose: () => void; onSaved: () => void;
}) {
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [totalCost, setTotalCost] = useState('');
  const [supplier, setSupplier] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) { setProductId(defaultProductId ?? ''); setQuantity(''); setTotalCost(''); setSupplier(''); setError(''); }
  }, [open, defaultProductId]);

  const p = products.find((x) => x.id === productId);
  const q = Number(quantity), c = Number(totalCost);

  const submit = async () => {
    if (!productId) return setError('Choose a product');
    if (!(q > 0)) return setError('Quantity must be more than 0');
    if (totalCost === '' || c < 0) return setError('Enter the total cost');
    setBusy(true);
    try {
      const r = await receiveStock({ data: { productId, quantity: q, totalCost: c, supplierName: supplier.trim() } });
      toast.success(`Stock now ${qty(r.newStock, p?.baseUnit)} · cost ${kes(r.newCost)}/${p?.baseUnit}`);
      onSaved(); onClose();
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Receive stock</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1"><Label>Product</Label>
            <Select value={productId} onValueChange={setProductId}>
              <SelectTrigger><SelectValue placeholder="Choose product" /></SelectTrigger>
              <SelectContent>{products.map((x) => <SelectItem key={x.id} value={x.id}>{x.productName}</SelectItem>)}</SelectContent>
            </Select></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label>Quantity ({p?.baseUnit ?? 'base unit'})</Label><Input type="number" step="any" value={quantity} onChange={(e) => setQuantity(e.target.value)} /></div>
            <div className="space-y-1"><Label>Total cost (KES)</Label><Input type="number" step="any" value={totalCost} onChange={(e) => setTotalCost(e.target.value)} /></div>
          </div>
          <div className="space-y-1"><Label>Supplier (optional)</Label><Input value={supplier} onChange={(e) => setSupplier(e.target.value)} /></div>
          {p && q > 0 && c >= 0 && totalCost !== '' && (
            <p className="rounded-lg bg-secondary p-3 text-xs text-secondary-foreground">
              New average cost: <b>{kes((Math.max(0, p.currentStock) * p.costPrice + c) / (Math.max(0, p.currentStock) + q))}</b> per {p.baseUnit} (was {kes(p.costPrice)})
            </p>
          )}
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Receive</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
