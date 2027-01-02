import { useEffect, useMemo, useState } from 'react';
import { Search, Minus, Plus, Trash2, Loader2, X } from 'lucide-react';
import { getCatalog, type GetCatalogOutputType } from '../functions/getCatalog.functions';
import { getCustomers, type GetCustomersOutputType } from '../functions/getCustomers.functions';
import { completeSale } from '../functions/completeSale.functions';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Skeleton } from '@project/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { cn } from '@project/components/lib/utils';
import { toast } from 'sonner';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { catalogQuery, customersQuery } from '../lib/queries';
import { PageHeader, EmptyState, PhoneFreeze } from '../components/Common';
import { PosIcon } from '../components/AppIcons';
import ReceiptDialog, { ReceiptData } from '../components/ReceiptDialog';
import { kes, qty, errMsg, parseQty } from '../lib/format';
import ViewToggle, { ProductThumb } from '../components/ViewToggle';
import { useViewMode } from '../lib/prefs';
import DeliveryBox, { type Delivery } from '../components/DeliveryBox';

type Product = GetCatalogOutputType['products'][0];
type Unit = Product['units'][0];
type Line = { product: Product; unit: Unit; quantity: number };
const METHODS = ['Cash', 'Mobile Payment', 'Store Credit'] as const;
const QUICK = [['¼', '1/4'], ['½', '1/2'], ['¾', '3/4'], ['1', '1'], ['2', '2']];
const fmtQ = (n: number) => String(Number(n.toFixed(3)));

/** Cart quantity box: accepts decimals or fractions (0.75, 1/4, 1 1/2) and applies on Enter or blur. */
function QtyInput({ value, onCommit }: { value: number; onCommit: (n: number) => void }) {
  const [text, setText] = useState(fmtQ(value));
  useEffect(() => setText(fmtQ(value)), [value]);
  const commit = () => {
    const n = parseQty(text);
    if (Number.isFinite(n) && n >= 0) onCommit(n); else { toast.error('Enter a quantity like 2, 0.75 or 1/4'); setText(fmtQ(value)); }
  };
  return <Input inputMode="decimal" className="h-7 w-16 px-1 text-center" value={text} onChange={(e) => setText(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && commit()} />;
}

export default function Pos() {
  const queryClient = useQueryClient();
  const catalog = useQuery(catalogQuery);
  const products: Product[] | null = useMemo(() => catalog.data?.products.filter((p) => p.active) ?? null, [catalog.data]);
  const customers: GetCustomersOutputType['customers'] = useQuery(customersQuery).data?.customers ?? [];
  useEffect(() => { if (catalog.error) toast.error(errMsg(catalog.error)); }, [catalog.error]);
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('All');
  const [picked, setPicked] = useState<Product | null>(null);
  const [cart, setCart] = useState<Line[]>([]);
  const [customerId, setCustomerId] = useState<string>('');
  const [method, setMethod] = useState<(typeof METHODS)[number]>('Cash');
  const [busy, setBusy] = useState(false);
  const [view, setView] = useViewMode('pos', 'grid');
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [addQty, setAddQty] = useState('1');
  const [delivery, setDelivery] = useState<Delivery | null>(null);
  const [resetKey, setResetKey] = useState(0);
  /** Phones: the sale slides up from the bottom. Larger screens always show it. */
  const [cartOpen, setCartOpen] = useState(false);

  const load = () => { queryClient.invalidateQueries(); };

  const filtered = useMemo(() => (products ?? []).filter((p) =>
    (cat === 'All' || p.category === cat) &&
    (p.productName.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase()))), [products, search, cat]);

  const usedBase = (pid: string, except?: number) =>
    cart.reduce((a, l, i) => (l.product.id === pid && i !== except ? a + l.unit.baseMultiplier * l.quantity : a), 0);

  const addUnit = (p: Product, u: Unit) => {
    const q = parseQty(addQty);
    if (!(q > 0)) return toast.error('Enter a quantity like 1, 0.75 or 1/4');
    if (usedBase(p.id) + u.baseMultiplier * q > p.currentStock + 1e-6) return toast.error(`Not enough ${p.productName} in stock`);
    setCart((c) => {
      const i = c.findIndex((l) => l.unit.id === u.id);
      if (i >= 0) return c.map((l, j) => (j === i ? { ...l, quantity: Number((l.quantity + q).toFixed(3)) } : l));
      return [...c, { product: p, unit: u, quantity: q }];
    });
  };

  const setQty = (i: number, q: number) => {
    const l = cart[i];
    if (q <= 0) return setCart((c) => c.filter((_, j) => j !== i));
    if (usedBase(l.product.id, i) + l.unit.baseMultiplier * q > l.product.currentStock + 1e-6) return toast.error(`Only ${qty(l.product.currentStock, l.product.baseUnit)} of ${l.product.productName} in stock`);
    setCart((c) => c.map((x, j) => (j === i ? { ...x, quantity: q } : x)));
  };

  const total = cart.reduce((a, l) => a + l.unit.sellingPrice * l.quantity, 0);
  const customer = customers.find((c) => c.id === customerId);
  const overLimit = method === 'Store Credit' && customer && customer.outstandingDebt + total > customer.creditLimit;

  const checkout = async () => {
    setBusy(true);
    try {
      const res = await completeSale({ data: { customerId: customerId || undefined, paymentMethod: method, items: cart.map((l) => ({ unitId: l.unit.id, quantity: l.quantity })), delivery: delivery ?? undefined } });
      setReceipt({ ...res, method, customerName: customer?.customerName ?? 'Walk-in', lines: cart.map((l) => ({ name: l.product.productName, unit: l.unit.unitName, quantity: l.quantity, price: l.unit.sellingPrice })) });
      setCart([]); setPicked(null); setCartOpen(false); setMethod('Cash'); setCustomerId(''); setResetKey(k => k + 1);
      load();
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <div className="pb-16 lg:pb-0">
      <PageHeader subtitle="Tap a product, pick how it's sold, then check out" />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-4">
          <div className="flex gap-2">
            <PhoneFreeze kind="search"><div className="relative min-w-0 flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search product or SKU" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div></PhoneFreeze>
            <ViewToggle mode={view} onChange={setView} />
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {['All', 'Fruits', 'Vegetables', 'Herbs & Spices', 'Other'].map((c) => (
              <Button key={c} size="sm" className="shrink-0 rounded-full" variant={cat === c ? 'default' : 'outline'} onClick={() => setCat(c)}>{c}</Button>
            ))}
          </div>
          {!products ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
          ) : filtered.length === 0 ? (
            <EmptyState icon={<PosIcon className="h-8 w-8" />} title="No products" text="Add products and their sell units in Inventory." />
          ) : view === 'grid' ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
              {filtered.map((p) => (
                <button key={p.id} onClick={() => setPicked(p)}
                  className={cn('overflow-hidden rounded-xl border bg-card text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md',
                    picked?.id === p.id && 'ring-2 ring-primary', p.currentStock <= 0 && 'opacity-50')}>
                  <ProductThumb url={p.imageUrl} name={p.productName} className="aspect-[3/2] w-full rounded-none text-3xl" />
                  <div className="p-3">
                    <p className="font-bold leading-tight">{p.productName}</p>
                    <p className={cn('mt-1 text-xs', p.lowStock ? 'font-semibold text-warn' : 'text-muted-foreground')}>{qty(p.currentStock, p.baseUnit)} in stock</p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="divide-y rounded-xl border bg-card shadow-sm">
              {filtered.map((p) => (
                <button key={p.id} onClick={() => setPicked(p)}
                  className={cn('flex w-full items-center gap-3 p-3 text-left transition hover:bg-secondary', picked?.id === p.id && 'bg-secondary', p.currentStock <= 0 && 'opacity-50')}>
                  <ProductThumb url={p.imageUrl} name={p.productName} className="h-10 w-10 shrink-0" />
                  <div className="min-w-0 flex-1"><p className="truncate font-bold">{p.productName}</p><p className="text-xs text-muted-foreground">{p.sku} · {p.units.length} units</p></div>
                  <span className={cn('text-sm', p.lowStock ? 'font-semibold text-warn' : 'text-muted-foreground')}>{qty(p.currentStock, p.baseUnit)}</span>
                </button>
              ))}
            </div>
          )}
          {picked && (
            <>
            <button aria-label="Close" className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setPicked(null)} />
            <div className="fixed inset-x-0 bottom-0 z-40 max-h-[80dvh] overflow-y-auto rounded-t-3xl border bg-card p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-xl lg:sticky lg:bottom-4 lg:z-10 lg:rounded-2xl">
              <div className="mb-3 flex items-center justify-between gap-2"><p className="font-display text-lg font-semibold">{picked.productName}: choose a unit</p>
                <Button size="icon" variant="ghost" aria-label="Close" onClick={() => setPicked(null)}><X className="h-5 w-5" /></Button></div>
              <div className="mb-3 flex flex-wrap items-center gap-1.5">
                <span className="text-sm text-muted-foreground">Quantity</span>
                <Input inputMode="decimal" className="h-8 w-20 text-center" value={addQty} onChange={(e) => setAddQty(e.target.value)} />
                {QUICK.map(([label, v]) => <Button key={v} size="sm" variant={addQty === v ? 'default' : 'outline'} className="h-8 min-w-9 px-2" onClick={() => setAddQty(v)}>{label}</Button>)}
              </div>
              {picked.units.length === 0 ? <p className="text-sm text-muted-foreground">No sell units yet. Add them in Inventory.</p> : (
                <div className="flex flex-wrap gap-2">
                  {picked.units.map((u) => (
                    <Button key={u.id} variant="outline" onClick={() => addUnit(picked, u)} className="h-auto min-w-[calc(50%-0.25rem)] flex-1 flex-col items-start py-2 sm:min-w-0 sm:flex-none">
                      <span className="font-bold">{u.unitName}</span>
                      <span className="text-xs text-muted-foreground">{qty(u.baseMultiplier, picked.baseUnit)} · {kes(u.sellingPrice)}</span>
                      {parseQty(addQty) > 0 && parseQty(addQty) !== 1 && <span className="text-xs font-semibold text-primary">× {fmtQ(parseQty(addQty))} = {kes(u.sellingPrice * parseQty(addQty))}</span>}
                    </Button>
                  ))}
                </div>
              )}
              {cart.length > 0 && <Button className="mt-3 w-full lg:hidden" onClick={() => { setPicked(null); setCartOpen(true); }}>View sale · {kes(total)}</Button>}
            </div>
            </>
          )}
        </div>

        {cart.length > 0 && (
          <button onClick={() => setCartOpen(true)} className="above-bar tile-hero fixed inset-x-3 bottom-[4.75rem] z-30 flex items-center gap-3 rounded-2xl px-4 py-2 text-white shadow-lg lg:hidden">
            <PosIcon className="h-6 w-6" /><span className="flex-1 text-left font-semibold">{cart.length} item{cart.length === 1 ? '' : 's'}</span><span className="font-display text-xl font-semibold">{kes(total)}</span>
          </button>
        )}
        {cartOpen && <button aria-label="Close sale" className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setCartOpen(false)} />}
        <aside className={cn('h-fit space-y-4 border bg-card p-5 shadow-md transition-transform duration-300 lg:visible lg:sticky lg:top-[calc(var(--head,0px)+1rem)] lg:z-0 lg:max-h-none lg:translate-y-0 lg:rounded-2xl',
          'fixed inset-x-0 bottom-0 z-40 max-h-[90dvh] overflow-y-auto rounded-t-3xl pb-[max(1.25rem,env(safe-area-inset-bottom))]', cartOpen ? 'translate-y-0' : 'invisible translate-y-full')}>
          <div className="flex items-center justify-between"><p className="font-display text-xl font-semibold">Current Sale</p>
            <Button size="icon" variant="ghost" className="lg:hidden" aria-label="Close sale" onClick={() => setCartOpen(false)}><X className="h-5 w-5" /></Button></div>
          {cart.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">Cart is empty</p> : (
            <div className="max-h-72 space-y-3 overflow-auto">
              {cart.map((l, i) => (
                <div key={l.unit.id} className="flex items-center gap-2 text-sm">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{fmtQ(l.quantity)} × {l.unit.unitName} · {l.product.productName}</p>
                    <p className="text-xs text-muted-foreground">−{qty(l.unit.baseMultiplier * l.quantity, l.product.baseUnit)} · {kes(l.unit.sellingPrice * l.quantity)}</p>
                  </div>
                  <Button size="icon" variant="outline" aria-label="Less" className="h-9 w-9 lg:h-7 lg:w-7" onClick={() => setQty(i, l.quantity > 1 ? l.quantity - 1 : Math.max(0, Number((l.quantity - 0.25).toFixed(3))))}><Minus className="h-3 w-3" /></Button>
                  <QtyInput value={l.quantity} onCommit={(n) => setQty(i, n)} />
                  <Button size="icon" variant="outline" aria-label="More" className="h-9 w-9 lg:h-7 lg:w-7" onClick={() => setQty(i, l.quantity < 1 ? Number((l.quantity + 0.25).toFixed(3)) : l.quantity + 1)}><Plus className="h-3 w-3" /></Button>
                  <Button size="icon" variant="ghost" aria-label="Remove" className="h-9 w-9 lg:h-7 lg:w-7" onClick={() => setQty(i, 0)}><Trash2 className="h-3 w-3" /></Button>
                </div>
              ))}
            </div>
          )}
          <div className="space-y-2 border-t pt-4">
            <Select value={customerId || 'walkin'} onValueChange={(v) => setCustomerId(v === 'walkin' ? '' : v)}>
              <SelectTrigger><SelectValue placeholder="Customer" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="walkin">Walk-in customer</SelectItem>
                {customers.map((c) => <SelectItem key={c.id} value={c.id}>{c.customerName}</SelectItem>)}
              </SelectContent>
            </Select>
            {customer && <p className="text-xs text-muted-foreground">Owes {kes(customer.outstandingDebt)} / limit {kes(customer.creditLimit)}</p>}
            <div className="grid grid-cols-3 gap-1">
              {METHODS.map((m) => <Button key={m} size="sm" variant={method === m ? 'default' : 'outline'} onClick={() => setMethod(m)} className="px-1 text-xs">{m === 'Mobile Payment' ? 'Mobile' : m}</Button>)}
            </div>
            {method === 'Store Credit' && !customer && <p className="text-xs font-semibold text-destructive">Choose a customer for store credit.</p>}
            {overLimit && <p className="text-xs font-semibold text-destructive">Over credit limit by {kes(customer!.outstandingDebt + total - customer!.creditLimit)}</p>}
          </div>
          <DeliveryBox total={total} onChange={setDelivery} resetKey={resetKey} />
          {delivery && delivery.deliveryFee > 0 && <div className="flex justify-between text-sm"><span>Delivery fee</span><span>{kes(delivery.deliveryFee)}</span></div>}
          <div className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2 font-display text-2xl font-semibold text-secondary-foreground"><span>Total</span><span>{kes(total + (delivery?.deliveryFee ?? 0))}</span></div>
          <Button size="lg" className="w-full" disabled={busy || cart.length === 0 || overLimit || (method === 'Store Credit' && !customer)} onClick={checkout}>
            {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Complete Sale
          </Button>
        </aside>
      </div>
      <ReceiptDialog data={receipt} onClose={() => setReceipt(null)} />
    </div>
  );
}
