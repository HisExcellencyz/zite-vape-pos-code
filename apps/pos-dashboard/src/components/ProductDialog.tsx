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
/** The units of measurement: the primary one's price, and the optional second and third units. */
type Measures = { primaryPrice: string; secondary: UnitDraft; tertiary: UnitDraft };
const noUnit: UnitDraft = { unitName: '', base: '', price: '' };
const measuresOf = (p?: Product): Measures => {
  const price = (name: string) => { const u = p?.units.find((x) => x.unitName.toLowerCase() === name.toLowerCase()); return u ? String(u.sellingPrice) : ''; };
  const unit = (name = '', size = 0): UnitDraft => (name ? { unitName: name, base: String(size), price: price(name) } : noUnit);
  return { primaryPrice: p ? price(p.baseUnit) : '', secondary: unit(p?.secondaryUnit, p?.secondarySize), tertiary: unit(p?.tertiaryUnit, p?.tertiarySize) };
};

const blank = { productName: '', sku: '', category: 'Fruits', baseUnit: 'kg', reorderThreshold: '10', active: true, imageUrl: '' };

export default function ProductDialog({ open, product, onClose, onSaved }: { open: boolean; product?: Product; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState(blank);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const { upload, isUploading } = useUpload();
  const [m, setM] = useState<Measures>(measuresOf());
  const [units, setUnits] = useState<UnitDraft[]>([]);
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
      setM(measuresOf(product)); setUnits([]); setOpening({ qty: '', cost: '', supplier: '' });
    }
  }, [open, product]);

  const submit = async () => {
    const parsed = schema.safeParse({ ...f, reorderThreshold: f.reorderThreshold === '' ? NaN : Number(f.reorderThreshold) });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
      return;
    }
    // Second and third units are optional, but a named one needs a size.
    const extra: Record<'secondary' | 'tertiary', { name: string; size: number; price?: number } | null> = { secondary: null, tertiary: null };
    for (const k of ['secondary', 'tertiary'] as const) {
      const u = m[k], name = u.unitName.trim();
      if (!name) { if (u.base.trim() || u.price.trim()) return toast.error(`Name the ${k} unit, or clear its size and price`); continue; }
      if (!(parseQty(u.base) > 0)) return toast.error(`Enter how many ${f.baseUnit} are in one ${name}`);
      if (u.price.trim() && !(Number(u.price) >= 0)) return toast.error(`Enter a valid price for ${name}`);
      extra[k] = { name, size: parseQty(u.base), price: u.price.trim() ? Number(u.price) : undefined };
    }
    if (m.primaryPrice.trim() && !(Number(m.primaryPrice) >= 0)) return toast.error(`Enter a valid price per ${f.baseUnit}`);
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
      const { id } = await saveProduct({ data: { id: product?.id, ...parsed.data, category: f.category, baseUnit: f.baseUnit, active: f.active, imageUrl: f.imageUrl, primaryPrice: m.primaryPrice.trim() ? Number(m.primaryPrice) : undefined, ...extra } });
      for (const u of unitRows) await saveUnit({ data: { productId: id, unitName: u.unitName.trim(), baseMultiplier: parseQty(u.base), sellingPrice: Number(u.price) } });
      if (!product && openQty > 0) await receiveStock({ data: { productId: id, quantity: openQty, totalCost: openQty * (Number(opening.cost) || 0), supplierName: opening.supplier.trim() || 'Opening stock' } });
      toast.success(product ? 'Product updated' : 'Product added');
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
      <DialogContent className="max-h-[92dvh] w-[calc(100%-1rem)] overflow-y-auto rounded-2xl p-4 sm:max-w-2xl sm:p-6">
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
          {field('reorderThreshold', `Reorder threshold (${f.baseUnit})`, 'number')}
          <div className="flex items-center gap-2 pt-6"><Switch checked={f.active} onCheckedChange={(v) => setF({ ...f, active: v })} /><Label>Active (shown in POS)</Label></div>
        </div>
        <div className="space-y-3 rounded-2xl border bg-secondary/40 p-3">
          <div><p className="font-semibold">Units of measurement</p>
            <p className="text-xs text-muted-foreground">Stock is counted in the primary unit. Add a second and third unit if you also buy, count or sell in them. A unit with a price can be sold in the POS.</p></div>
          <div className="space-y-1"><Label className="text-xs">Primary unit (required)</Label>
            <div className="grid grid-cols-2 gap-2">
              <Select value={f.baseUnit} disabled={!!product?.batches.length} onValueChange={(v) => setF({ ...f, baseUnit: v })}>
                <SelectTrigger className="bg-card" aria-label="Primary unit"><SelectValue /></SelectTrigger>
                <SelectContent>{BASE_UNITS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
              <Input className="bg-card" inputMode="decimal" aria-label="Primary unit price" placeholder={`Price per ${f.baseUnit}`} value={m.primaryPrice} onChange={(e) => setM({ ...m, primaryPrice: e.target.value })} />
            </div>
            {!!product?.batches.length && <p className="text-xs text-muted-foreground">Fixed while there is stock counted in {product.baseUnit}.</p>}
          </div>
          {(['secondary', 'tertiary'] as const).map((k) => (
            <div key={k} className="space-y-1"><Label className="text-xs">{k === 'secondary' ? 'Secondary' : 'Tertiary'} unit (optional)</Label>
              <div className="grid grid-cols-3 gap-2">
                <Input className="bg-card" aria-label={`${k} unit name`} placeholder={k === 'secondary' ? 'e.g. crate' : 'e.g. sack'} value={m[k].unitName} onChange={(e) => setM({ ...m, [k]: { ...m[k], unitName: e.target.value } })} />
                <Input className="bg-card" inputMode="decimal" aria-label={`${k} unit size`} placeholder={`Holds how many ${f.baseUnit}`} value={m[k].base} onChange={(e) => setM({ ...m, [k]: { ...m[k], base: e.target.value } })} />
                <Input className="bg-card" inputMode="decimal" aria-label={`${k} unit price`} placeholder="Price" value={m[k].price} onChange={(e) => setM({ ...m, [k]: { ...m[k], price: e.target.value } })} />
              </div>
            </div>
          ))}
        </div>
        {!product && (<>
          <div className="space-y-2 rounded-2xl border p-3">
            <div><p className="font-semibold">Other sell units <span className="text-xs font-normal text-muted-foreground">(optional)</span></p>
              <p className="text-xs text-muted-foreground">Extra sizes for the POS only, such as Half-Kg = 1/2. Rows without a price are skipped.</p></div>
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
          <div className="grid gap-3 rounded-2xl border p-3 sm:grid-cols-3">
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
