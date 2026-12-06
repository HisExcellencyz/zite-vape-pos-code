import { useEffect, useState } from 'react';
import { z } from 'zod/v3';
import { Loader2, ImagePlus, X } from 'lucide-react';
import { useUpload } from 'zitejs/upload';
import { ProductThumb } from './ViewToggle';
import { saveProduct } from '../functions/saveProduct.functions';
import { saveUnit } from '../functions/saveUnit.functions';
import { receiveStock } from '../functions/receiveStock.functions';
import { type GetCatalogOutputType } from '../functions/getCatalog.functions';
import { Plus, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@project/components/ui/dialog';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Switch } from '@project/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { toast } from 'sonner';
import { errMsg, parseQty, BASE_UNITS } from '../lib/format';

type Product = GetCatalogOutputType['products'][0];
const schema = z.object({
  productName: z.string().trim().min(1, 'Name is required'),
  sku: z.string().trim().min(1, 'SKU is required'),
  reorderThreshold: z.number({ invalid_type_error: 'Enter a number' }).min(0, 'Must be 0 or more'),
});
type UnitDraft = { unitName: string; base: string; price: string };
/** Starter sell units for a new product: Box, Kg and Piece, sized to the chosen base unit. */
const starterUnits = (base: string): UnitDraft[] =>
  base === 'box' ? [{ unitName: 'Box', base: '1', price: '' }, { unitName: 'Half-Box', base: '1/2', price: '' }, { unitName: 'Kg', base: '', price: '' }, { unitName: 'Piece', base: '', price: '' }]
  : base === 'piece' ? [{ unitName: 'Box', base: '', price: '' }, { unitName: 'Kg', base: '', price: '' }, { unitName: 'Piece', base: '1', price: '' }]
  : base === 'g' ? [{ unitName: 'Box', base: '', price: '' }, { unitName: 'Kg', base: '1000', price: '' }, { unitName: 'Piece', base: '', price: '' }]
  : [{ unitName: 'Box', base: '', price: '' }, { unitName: 'Kg', base: '1', price: '' }, { unitName: 'Half-Kg', base: '1/2', price: '' }, { unitName: 'Piece', base: '', price: '' }];

const blank = { productName: '', sku: '', category: 'Fruits', baseUnit: 'kg', reorderThreshold: '10', active: true, imageUrl: '' };

export default function ProductDialog({ open, product, onClose, onSaved }: { open: boolean; product?: Product; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState(blank);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const { upload, isUploading } = useUpload();
  const [units, setUnits] = useState<UnitDraft[]>(starterUnits('kg'));
  const [opening, setOpening] = useState({ qty: '', cost: '', supplier: '' });
  const setUnit = (i: number, patch: Partial<UnitDraft>) => setUnits((u) => u.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast.error('Choose an image file');
    try { const { url } = await upload(file); setF((x) => ({ ...x, imageUrl: url })); } catch (err) { toast.error(errMsg(err)); }
  };

  useEffect(() => {
    if (open) {
      setErrors({});
      setF(product ? { ...product, reorderThreshold: String(product.reorderThreshold) } : blank);
      setUnits(starterUnits('kg')); setOpening({ qty: '', cost: '', supplier: '' });
    }
  }, [open, product]);

  const submit = async () => {
    const parsed = schema.safeParse({ ...f, reorderThreshold: f.reorderThreshold === '' ? NaN : Number(f.reorderThreshold) });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
      return;
    }
    // New products: units with a price are saved; each needs a base quantity (decimals or fractions like 1/4).
    const unitRows = product ? [] : units.filter((u) => u.unitName.trim() && u.price.trim() !== '');
    for (const u of unitRows) {
      if (!(parseQty(u.base) > 0)) return toast.error(`Enter how many ${f.baseUnit} are in one ${u.unitName} (e.g. 15, 0.75 or 1/4)`);
      if (!(Number(u.price) >= 0)) return toast.error(`Enter a valid price for ${u.unitName}`);
    }
    const openQty = parseQty(opening.qty);
    if (!product && opening.qty.trim() && !(openQty > 0)) return toast.error('Opening stock must be a number like 25, 2.5 or 1/2');
    setBusy(true);
    try {
      const { id } = await saveProduct({ data: { id: product?.id, ...parsed.data, category: f.category, baseUnit: f.baseUnit, active: f.active, imageUrl: f.imageUrl } });
      for (const u of unitRows) await saveUnit({ data: { productId: id, unitName: u.unitName.trim(), baseMultiplier: parseQty(u.base), sellingPrice: Number(u.price) } });
      if (!product && openQty > 0) await receiveStock({ data: { productId: id, quantity: openQty, totalCost: openQty * (Number(opening.cost) || 0), supplierName: opening.supplier.trim() || 'Opening stock' } });
      toast.success(product ? 'Product updated' : `Product added with ${unitRows.length} sell unit${unitRows.length === 1 ? '' : 's'}`);
      onSaved(); onClose();
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  const field = (k: 'productName' | 'sku' | 'reorderThreshold', label: string, type = 'text') => (
    <div className="space-y-1">
      <Label>{label}</Label>
      <Input type={type} step="any" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
      {errors[k] && <p className="text-xs text-destructive">{errors[k]}</p>}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader><DialogTitle>{product ? 'Edit product' : 'Add product'}</DialogTitle></DialogHeader>
        <div className="flex items-center gap-4">
          <ProductThumb url={f.imageUrl} name={f.productName || '?'} className="h-20 w-20 shrink-0 text-2xl" />
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm" disabled={isUploading}>
              <label className="cursor-pointer">{isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ImagePlus className="mr-2 h-4 w-4" />}{f.imageUrl ? 'Change photo' : 'Upload photo'}
                <input type="file" accept="image/*" className="hidden" onChange={onFile} disabled={isUploading} /></label>
            </Button>
            {f.imageUrl && <Button variant="ghost" size="sm" onClick={() => setF({ ...f, imageUrl: '' })}><X className="mr-1 h-4 w-4" />Remove</Button>}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {field('productName', 'Product name')}
          {field('sku', 'SKU')}
          <div className="space-y-1"><Label>Category</Label>
            <Select value={f.category} onValueChange={(v) => setF({ ...f, category: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{['Fruits', 'Vegetables', 'Herbs & Spices', 'Other'].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select></div>
          <div className="space-y-1"><Label>Base unit</Label>
            <Select value={f.baseUnit} onValueChange={(v) => { setF({ ...f, baseUnit: v }); if (!product) setUnits(starterUnits(v)); }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{BASE_UNITS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select></div>
          {field('reorderThreshold', `Reorder threshold (${f.baseUnit})`, 'number')}
          <div className="flex items-center gap-2 pt-6"><Switch checked={f.active} onCheckedChange={(v) => setF({ ...f, active: v })} /><Label>Active (shown in POS)</Label></div>
        </div>
        {!product && (<>
          <div className="space-y-2 rounded-lg border p-3">
            <div><p className="font-semibold">Sell units</p>
              <p className="text-xs text-muted-foreground">Sell this product in several units. Base quantity = how many {f.baseUnit} one unit holds — decimals or fractions work (0.75, 1/4, 1 1/2). Rows without a price are skipped.</p></div>
            <div className="grid grid-cols-[1fr_90px_90px_32px] gap-2 text-xs text-muted-foreground"><span>Unit</span><span>Base qty ({f.baseUnit})</span><span>Price (KES)</span><span /></div>
            {units.map((u, i) => (
              <div key={i} className="grid grid-cols-[1fr_90px_90px_32px] gap-2">
                <Input value={u.unitName} placeholder="e.g. Box" onChange={(e) => setUnit(i, { unitName: e.target.value })} />
                <Input value={u.base} placeholder="e.g. 15" inputMode="decimal" onChange={(e) => setUnit(i, { base: e.target.value })} />
                <Input value={u.price} placeholder="0" type="number" step="any" onChange={(e) => setUnit(i, { price: e.target.value })} />
                <Button size="icon" variant="ghost" onClick={() => setUnits(units.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
            <Button variant="ghost" size="sm" className="text-primary" onClick={() => setUnits([...units, { unitName: '', base: '', price: '' }])}><Plus className="mr-1 h-4 w-4" />Add unit</Button>
          </div>
          <div className="grid gap-3 rounded-lg border p-3 sm:grid-cols-3">
            <p className="font-semibold sm:col-span-3">Opening stock <span className="text-xs font-normal text-muted-foreground">(optional)</span></p>
            <div className="space-y-1"><Label>Quantity ({f.baseUnit})</Label><Input value={opening.qty} inputMode="decimal" placeholder="e.g. 45.5 or 1/2" onChange={(e) => setOpening({ ...opening, qty: e.target.value })} /></div>
            <div className="space-y-1"><Label>Cost per {f.baseUnit}</Label><Input type="number" step="any" value={opening.cost} placeholder="KES" onChange={(e) => setOpening({ ...opening, cost: e.target.value })} /></div>
            <div className="space-y-1"><Label>Supplier</Label><Input value={opening.supplier} placeholder="Optional" onChange={(e) => setOpening({ ...opening, supplier: e.target.value })} /></div>
          </div>
        </>)}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={busy || isUploading}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
