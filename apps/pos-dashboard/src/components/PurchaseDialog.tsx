import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { createPurchase, receiveItems, type PurchaseRow } from '../functions/purchases.functions';
import type { CatalogProduct } from '../functions/getCatalog.functions';
import { catalogQuery } from '../lib/queries';
import { productUnits, type UnitLevel } from '../lib/units';
import { errMsg, kes, parseQty, qty } from '../lib/format';

type Row = { productId: string; level: UnitLevel; quantity: string; unitCost: string };
const blank: Row = { productId: '', level: 'primary', quantity: '', unitCost: '' };

/** What one primary unit cost last time: the newest batch, else the average. */
const lastCost = (p: CatalogProduct) => p.batches[p.batches.length - 1]?.cost ?? p.costPrice;
const asCost = (n: number) => (n > 0 ? String(Number(n.toFixed(2))) : '');

/**
 * A new purchase order, whose items wait for a colleague to confirm them. With `receive`, items that are already here go straight into stock,
 * and orders still `waiting` for this person are listed first, so the same delivery isn't added twice.
 */
export default function PurchaseDialog({ open, defaultProductId, receive, waiting = [], onConfirm, onClose, onSaved }: { open: boolean; defaultProductId?: string; receive?: boolean; waiting?: PurchaseRow[]; onConfirm?: (p: PurchaseRow) => void; onClose: () => void; onSaved: () => void }) {
  const products = useQuery(catalogQuery).data?.products ?? [];
  const [supplier, setSupplier] = useState('');
  const [notes, setNotes] = useState('');
  const [rows, setRows] = useState<Row[]>([blank]);
  const [busy, setBusy] = useState(false);
  const find = (id: string) => products.find((p) => p.id === id);

  useEffect(() => {
    if (!open) return;
    const p = defaultProductId ? find(defaultProductId) : undefined;
    setSupplier(''); setNotes(''); setRows([p ? { ...blank, productId: p.id, unitCost: asCost(lastCost(p)) } : blank]);
  }, [open, defaultProductId]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (i: number, patch: Partial<Row>) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  /** A new product or unit starts from the last cost, which can then be changed for this purchase only. */
  const choose = (i: number, productId: string, level: UnitLevel) => {
    const p = find(productId);
    const size = p ? productUnits(p).find((u) => u.level === level)?.size ?? 1 : 1;
    set(i, { productId, level, unitCost: p ? asCost(lastCost(p) * size) : '' });
  };
  const total = rows.reduce((a, r) => a + (parseQty(r.quantity) || 0) * (Number(r.unitCost) || 0), 0);

  const submit = async () => {
    const used = rows.filter((r) => r.productId || r.quantity || r.unitCost);
    if (!used.length) return toast.error('Add at least one product');
    for (const r of used) {
      const p = find(r.productId);
      if (!p) return toast.error('Choose a product in every row');
      if (!(parseQty(r.quantity) > 0)) return toast.error(`Enter how much ${p.productName} you ${receive ? 'received' : 'bought'}`);
      if (r.unitCost.trim() === '' || !(Number(r.unitCost) >= 0)) return toast.error(`Enter the cost of ${p.productName}`);
    }
    setBusy(true);
    try {
      const res = await (receive ? receiveItems : createPurchase)({ data: { supplierName: supplier, notes, items: used.map((r) => ({ productId: r.productId, level: r.level, quantity: parseQty(r.quantity), unitCost: Number(r.unitCost) })) } });
      toast.success(receive ? `Received. ${used.length} item${used.length === 1 ? '' : 's'} added to stock (order #${res.purchaseNumber}).` : `Purchase order #${res.purchaseNumber} saved. The team will see it and confirm what arrives.`);
      onSaved(); onClose();
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-1rem)] overflow-y-auto rounded-2xl p-4 sm:max-w-2xl sm:p-6">
        <DialogHeader><DialogTitle>{receive ? 'Receive items' : 'New purchase order'}</DialogTitle>
          <DialogDescription>{receive ? 'For goods that are here now. They go into stock at once, each as its own batch with its own cost.' : 'Stock goes up once another team member confirms what arrived. Each item becomes its own batch with its own cost.'}</DialogDescription></DialogHeader>
        {receive && waiting.length > 0 && (
          <div className="space-y-2 rounded-2xl border-2 border-accent p-3 text-sm">
            <p><b>Already ordered?</b> Confirm it here instead of typing it again.</p>
            {waiting.map((p) => (
              <div key={p.id} className="flex items-center gap-2">
                <span className="min-w-0 flex-1"><b>#{p.purchaseNumber} {p.supplierName || 'No supplier'}</b><span className="block truncate text-xs text-muted-foreground">{p.items.filter((i) => i.status === 'Ordered').map((i) => `${qty(i.ordered, i.unitName)} ${i.productName}`).join(', ')}</span></span>
                <Button size="sm" variant="outline" onClick={() => onConfirm?.(p)}>What arrived?</Button>
              </div>
            ))}
          </div>
        )}
        <div className="space-y-1"><Label htmlFor="p-supplier">Supplier (optional)</Label><Input id="p-supplier" value={supplier} onChange={(e) => setSupplier(e.target.value)} placeholder="e.g. Wakulima Market" /></div>
        <div className="space-y-3">
          {rows.map((r, i) => {
            const p = find(r.productId);
            const units = p ? productUnits(p) : [];
            const unit = units.find((u) => u.level === r.level) ?? units[0];
            const n = parseQty(r.quantity), cost = Number(r.unitCost) || 0;
            const before = p && unit ? lastCost(p) * unit.size : 0;
            const change = before > 0 && r.unitCost !== '' ? (cost - before) / before : 0;
            return (
              <div key={i} className="space-y-2 rounded-2xl border bg-secondary/40 p-3">
                <div className="flex gap-2">
                  <Select value={r.productId} onValueChange={(v) => choose(i, v, 'primary')}>
                    <SelectTrigger className="flex-1 bg-card" aria-label="Product"><SelectValue placeholder="Choose product" /></SelectTrigger>
                    <SelectContent>{products.map((x) => <SelectItem key={x.id} value={x.id}>{x.productName}</SelectItem>)}</SelectContent>
                  </Select>
                  {rows.length > 1 && <Button size="icon" variant="ghost" aria-label="Remove item" onClick={() => setRows(rows.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1"><Label className="text-xs">Quantity</Label><Input className="bg-card" inputMode="decimal" value={r.quantity} placeholder="0" onChange={(e) => set(i, { quantity: e.target.value })} /></div>
                  <div className="space-y-1"><Label className="text-xs">Unit</Label>
                    <Select value={unit?.level ?? 'primary'} disabled={!p} onValueChange={(v) => choose(i, r.productId, v as UnitLevel)}>
                      <SelectTrigger className="bg-card" aria-label="Unit"><SelectValue /></SelectTrigger>
                      <SelectContent>{(units.length ? units : [{ level: 'primary' as const, name: 'unit', size: 1 }]).map((u) => <SelectItem key={u.level} value={u.level}>{u.name}</SelectItem>)}</SelectContent>
                    </Select></div>
                  <div className="space-y-1"><Label className="text-xs">Cost / {unit?.name ?? 'unit'}</Label><Input className="bg-card" inputMode="decimal" value={r.unitCost} placeholder="KES" onChange={(e) => set(i, { unitCost: e.target.value })} /></div>
                </div>
                {p && unit && (
                  <p className="flex flex-wrap justify-between gap-x-3 text-xs text-muted-foreground">
                    <span>{before > 0 ? `Last cost ${kes(before)}` : 'First purchase of this product'}
                      {Math.abs(change) >= 0.005 && <b className={change > 0 ? ' text-destructive' : ' text-primary'}> {change > 0 ? '▲' : '▼'} {Math.abs(change * 100).toFixed(0)}%</b>}
                      {unit.size !== 1 && n > 0 && ` · ${qty(n * unit.size, p.baseUnit)}`}</span>
                    {n > 0 && <b className="text-foreground">{kes(n * cost)}</b>}
                  </p>
                )}
              </div>
            );
          })}
          <Button variant="outline" size="sm" onClick={() => setRows([...rows, blank])}><Plus className="mr-1 h-4 w-4" />Add item</Button>
        </div>
        <div className="space-y-1"><Label htmlFor="p-notes">Notes (optional)</Label><Input id="p-notes" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
        <DialogFooter className="flex-row items-center justify-between gap-2 sm:justify-between">
          <div><p className="text-xs text-muted-foreground">Total</p><p className="font-display text-2xl font-semibold">{kes(total)}</p></div>
          <Button size="lg" onClick={submit} disabled={busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{receive ? 'Add to stock' : 'Save order'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
