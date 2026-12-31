import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Pencil, Trash2, Plus, Truck, Check, X } from 'lucide-react';
import { saveUnit } from '../functions/saveUnit.functions';
import { deleteUnit } from '../functions/deleteUnit.functions';
import { deleteProduct } from '../functions/deleteProduct.functions';
import { type GetCatalogOutputType } from '../functions/getCatalog.functions';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@project/components/ui/sheet';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@project/components/ui/alert-dialog';
import { toast } from 'sonner';
import ProductDialog from './ProductDialog';
import PurchaseDialog from './PurchaseDialog';
import CostEditor from './CostEditor';
import { kes, qty, errMsg, parseQty, fmtDate } from '../lib/format';
import { inUnits, productUnits } from '../lib/units';
import { useAccess } from '../lib/access';
import { ProductThumb } from './ViewToggle';

/** Quick presets. Box sizes come from the product's existing Box unit (or a 10-unit default you can edit). */
function presets(p: Product): Draft[] {
  const box = p.units.find((u) => u.unitName.toLowerCase() === 'box')?.baseMultiplier ?? 10;
  const perBase = p.units.find((u) => u.baseMultiplier === 1)?.sellingPrice;
  const price = (m: number) => (perBase ? String(Math.round(perBase * m)) : '');
  const list: [string, number][] = [['Box', box], ['Half-Box', box / 2], ['Quarter-Box', box / 4]];
  if (p.baseUnit === 'kg') list.push(['Kg', 1], ['Half-Kg', 0.5], ['Quarter-Kg', 0.25], ['Piece', 0.2]);
  else if (p.baseUnit === 'g') list.push(['Kg', 1000], ['Half-Kg', 500], ['Quarter-Kg', 250]);
  else if (p.baseUnit === 'box') list.splice(0, 3, ['Box', 1], ['Half-Box', 0.5], ['Quarter-Box', 0.25], ['Three-Quarter-Box', 0.75]);
  else list.push(['Piece', 1], ['Dozen', 12], ['Half-Dozen', 6]);
  const have = new Set(p.units.map((u) => u.unitName.toLowerCase()));
  return list.filter(([n]) => !have.has(n.toLowerCase())).map(([n, m]) => ({ unitName: n, baseMultiplier: String(Number(m.toFixed(3))), sellingPrice: price(m) }));
}

type Product = GetCatalogOutputType['products'][0];
type Draft = { id?: string; unitName: string; baseMultiplier: string; sellingPrice: string };

function UnitRow({ draft, baseUnit, onSave, onCancel }: { draft: Draft; baseUnit: string; onSave: (d: Draft) => void; onCancel: () => void }) {
  const [d, setD] = useState(draft);
  return (
    <div className="grid grid-cols-[1fr_90px_100px_auto] items-center gap-2">
      <Input placeholder="e.g. Box" value={d.unitName} onChange={(e) => setD({ ...d, unitName: e.target.value })} />
      <Input inputMode="decimal" placeholder={`${baseUnit}, e.g. 1/4`} value={d.baseMultiplier} onChange={(e) => setD({ ...d, baseMultiplier: e.target.value })} />
      <Input type="number" step="any" placeholder="KES" value={d.sellingPrice} onChange={(e) => setD({ ...d, sellingPrice: e.target.value })} />
      <div className="flex"><Button size="icon" variant="ghost" onClick={() => onSave(d)}><Check className="h-4 w-4" /></Button><Button size="icon" variant="ghost" onClick={onCancel}><X className="h-4 w-4" /></Button></div>
    </div>
  );
}

export default function ProductSheet({ product, onClose, onChanged }: { product: Product | null; onClose: () => void; onChanged: () => void }) {
  const [editing, setEditing] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [buyOpen, setBuyOpen] = useState(false);
  const { can } = useAccess();
  const nav = useNavigate();
  const [confirm, setConfirm] = useState(false);
  const [preset, setPreset] = useState<Draft | null>(null);

  const save = async (d: Draft) => {
    if (!product) return;
    const m = parseQty(d.baseMultiplier), price = Number(d.sellingPrice);
    if (!d.unitName.trim()) return toast.error('Unit name is required');
    if (!(m > 0)) return toast.error(`Base quantity must be more than 0 (e.g. 15, 0.75 or 1/4)`);
    if (d.sellingPrice === '' || price < 0) return toast.error('Enter a selling price');
    try {
      await saveUnit({ data: { id: d.id, productId: product.id, unitName: d.unitName.trim(), baseMultiplier: m, sellingPrice: price } });
      setEditing(null); setPreset(null); onChanged();
    } catch (e) { toast.error(errMsg(e)); }
  };

  const remove = async (id: string) => {
    try { await deleteUnit({ data: { id } }); onChanged(); } catch (e) { toast.error(errMsg(e)); }
  };

  const removeProduct = async () => {
    if (!product) return;
    try { await deleteProduct({ data: { id: product.id } }); toast.success('Product deleted'); onClose(); onChanged(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <Sheet open={!!product} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        {product && (<>
          <ProductThumb url={product.imageUrl} name={product.productName} className="mb-3 aspect-[16/9] w-full text-5xl" />
          <SheetHeader><SheetTitle className="font-display text-2xl">{product.productName}</SheetTitle></SheetHeader>
          <p className="text-sm text-muted-foreground">{product.sku} · {product.category}</p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
            <div className="tile-hero rounded-lg p-3 text-white"><p className="text-xs opacity-90">Stock</p><p className="font-bold">{qty(product.currentStock, product.baseUnit)}</p><p className="text-xs opacity-90">{inUnits(product.currentStock, product)}</p></div>
            <div className="rounded-lg bg-secondary p-3"><p className="text-xs text-muted-foreground">Average cost / {product.baseUnit}</p><p className="font-bold">{kes(product.costPrice)}</p></div>
            <div className="rounded-lg bg-secondary p-3"><p className="text-xs text-muted-foreground">Reorder at</p><p className="font-bold">{qty(product.reorderThreshold)}</p></div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {can('purchases', 'create') && <Button size="sm" onClick={() => setBuyOpen(true)}><Truck className="mr-2 h-4 w-4" />Buy more</Button>}
            <Button size="sm" variant="outline" onClick={() => setEditOpen(true)}><Pencil className="mr-2 h-4 w-4" />Edit</Button>
            <Button size="sm" variant="outline" className="text-destructive" onClick={() => setConfirm(true)}><Trash2 className="mr-2 h-4 w-4" />Delete</Button>
          </div>

          {product.onOrder > 0 && <button className="mt-3 w-full rounded-lg bg-accent p-2.5 text-left text-sm font-semibold text-accent-foreground" onClick={() => nav({ to: '/purchases' })}>{qty(product.onOrder, product.baseUnit)} on the way. Tap to see the purchase.</button>}

          <h3 className="mb-2 mt-6 text-lg font-semibold">Units of Measurement</h3>
          <div className="flex flex-wrap gap-2 text-sm">
            {productUnits(product).map((u) => <span key={u.level} className="rounded-full border px-3 py-1"><b>{u.name}</b>{u.size !== 1 && ` = ${qty(u.size, product.baseUnit)}`}</span>)}
          </div>

          <h3 className="mb-2 mt-6 text-lg font-semibold">Batches in Stock</h3>
          {product.batches.length === 0 ? <p className="text-sm text-muted-foreground">No stock right now.</p> : (
            <div className="divide-y rounded-lg border">
              {product.batches.map((b, i) => (
                <div key={b.id} className="flex items-center justify-between gap-2 p-3 text-sm">
                  <div className="min-w-0"><p className="font-semibold">#{b.batchNumber} · {qty(b.remaining, product.baseUnit)} left{i === 0 && product.batches.length > 1 && <span className="ml-1.5 text-xs text-primary">sells first</span>}</p>
                    <p className="truncate text-xs text-muted-foreground">{fmtDate(b.arrivedAt)}{b.supplierName && ` · ${b.supplierName}`}</p></div>
                  <CostEditor batchId={b.id} cost={b.cost} unit={product.baseUnit} canEdit={can('purchases', 'edit')} onSaved={onChanged} />
                </div>
              ))}
            </div>
          )}

          <h3 className="mb-2 mt-6 text-lg font-semibold">Sell Units</h3>
          <p className="mb-3 text-xs text-muted-foreground">Sell the same product in as many units as you like — boxes, fractions of boxes, kilograms, fractions of a kilogram or pieces. Set how many {product.baseUnit} each contains and its price.</p>
          {presets(product).length > 0 && editing !== 'new' && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {presets(product).map((d) => (
                <Button key={d.unitName} size="sm" variant="secondary" className="h-7 text-xs" onClick={() => { setPreset(d); setEditing('new'); }}><Plus className="mr-1 h-3 w-3" />{d.unitName}</Button>
              ))}
            </div>
          )}
          <div className="space-y-2">
            {product.units.map((u) => editing === u.id ? (
              <UnitRow key={u.id} baseUnit={product.baseUnit} draft={{ id: u.id, unitName: u.unitName, baseMultiplier: String(u.baseMultiplier), sellingPrice: String(u.sellingPrice) }} onSave={save} onCancel={() => setEditing(null)} />
            ) : (
              <div key={u.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                <span className="font-semibold">{u.unitName}</span>
                <span className="text-muted-foreground">{qty(u.baseMultiplier, product.baseUnit)}</span>
                <span>{kes(u.sellingPrice)}</span>
                <div className="flex"><Button size="icon" variant="ghost" onClick={() => setEditing(u.id)}><Pencil className="h-4 w-4" /></Button><Button size="icon" variant="ghost" onClick={() => remove(u.id)}><Trash2 className="h-4 w-4" /></Button></div>
              </div>
            ))}
            {editing === 'new' ? (
              <UnitRow baseUnit={product.baseUnit} draft={preset ?? { unitName: '', baseMultiplier: '', sellingPrice: '' }} onSave={save} onCancel={() => { setEditing(null); setPreset(null); }} />
            ) : (
              <Button variant="ghost" size="sm" className="text-primary" onClick={() => { setPreset(null); setEditing('new'); }}><Plus className="mr-1 h-4 w-4" />Add unit</Button>
            )}
          </div>
          <ProductDialog open={editOpen} product={product} onClose={() => setEditOpen(false)} onSaved={onChanged} />
          <PurchaseDialog open={buyOpen} defaultProductId={product.id} onClose={() => setBuyOpen(false)} onSaved={onChanged} />
          <AlertDialog open={confirm} onOpenChange={setConfirm}>
            <AlertDialogContent>
              <AlertDialogHeader><AlertDialogTitle>Delete {product.productName}?</AlertDialogTitle>
                <AlertDialogDescription>This removes the product, its sell units and stock record. Past sales stay in history.</AlertDialogDescription></AlertDialogHeader>
              <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={removeProduct}>Delete</AlertDialogAction></AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>)}
      </SheetContent>
    </Sheet>
  );
}
