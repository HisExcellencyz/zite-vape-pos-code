import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronDown, ClipboardCheck, Loader2, RotateCcw, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@project/components/ui/badge';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Skeleton } from '@project/components/ui/skeleton';
import { cn } from '@project/components/lib/utils';
import type { CatalogProduct } from '../functions/getCatalog.functions';
import { saveStockTake } from '../functions/stockTake.functions';
import { ActionButton, bySort, EmptyState, PageHeader, SortChips, StatCard, type Sort } from '../components/Common';
import { CustomersIcon, InventoryIcon, StockTakeIcon, ValueIcon } from '../components/AppIcons';
import ImportExport from '../components/ImportExport';
import { ProductThumb } from '../components/ViewToggle';
import { useAccess } from '../lib/access';
import { hasMixedCosts } from '../lib/batchMath';
import { catalogQuery, stockTakesQuery } from '../lib/queries';
import { readEntry, startEntry, withUnits, type CountEntry } from '../lib/stockCount';
import { inUnits, productUnits } from '../lib/units';
import { errMsg, fmtDate, fmtDateTime, kes, qty } from '../lib/format';

type Row = CatalogProduct & { value: number };
type SortKey = 'productName' | 'value' | 'currentStock';
const DRAFT = 'sayari-stock-take';
/** A count is due again after a week: fresh produce moves fast. */
const DUE_DAYS = 7;
const signed = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${kes(Math.abs(n))}`;

export default function StockTake() {
  const qc = useQueryClient();
  const { can } = useAccess();
  const catalog = useQuery(catalogQuery);
  const history = useQuery(stockTakesQuery);
  const error = catalog.error ?? history.error;
  useEffect(() => { if (error) toast.error(errMsg(error)); }, [error]);
  const products = catalog.data?.products ?? null;
  const takes = history.data?.takes ?? null;

  // A half-finished count survives a locked phone or a closed tab.
  const [entries, setEntries] = useState<Record<string, CountEntry>>(() => { try { return JSON.parse(localStorage.getItem(DRAFT) || '{}'); } catch { return {}; } });
  const [counting, setCounting] = useState(() => Object.keys(entries).length > 0);
  useEffect(() => { if (Object.keys(entries).length) localStorage.setItem(DRAFT, JSON.stringify(entries)); else localStorage.removeItem(DRAFT); }, [entries]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<Sort<SortKey>>({ key: 'productName', dir: 1 });
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [openTake, setOpenTake] = useState<string | null>(null);

  const rows: Row[] = useMemo(() => (products ?? []).map((p) => ({ ...p, value: p.batches.reduce((a, b) => a + b.remaining * b.cost, 0) })), [products]);
  const shown = rows.filter((p) => (p.active || p.currentStock > 0) && `${p.productName} ${p.sku}`.toLowerCase().includes(search.trim().toLowerCase())).sort(bySort<Row, SortKey>(sort));
  const total = rows.reduce((a, p) => a + p.value, 0);
  const results = rows.map((p) => ({ p, r: readEntry(entries[p.id], p) })).filter((x) => x.r);
  const bad = results.filter((x) => x.r!.error);
  const diff = results.reduce((a, x) => a + (x.r!.error ? 0 : x.r!.countedValue - x.r!.expectedValue), 0);
  const last = takes?.[0];
  const days = last ? Math.floor((Date.now() - new Date(last.countedAt).getTime()) / 86400000) : null;
  const due = days === null || days >= DUE_DAYS;

  const change = (p: Row, fn: (e: CountEntry) => CountEntry) => setEntries((all) => ({ ...all, [p.id]: fn(all[p.id] ?? startEntry(p)) }));
  const clear = (id: string) => setEntries(({ [id]: _, ...rest }) => rest);

  const save = async () => {
    if (bad.length) return toast.error(`${bad[0].p.productName}: ${bad[0].r!.error}`);
    setBusy(true);
    try {
      const res = await saveStockTake({ data: { notes, products: results.map(({ p, r }) => ({ productId: p.id, batches: r!.batches, ...(r!.found ? { found: r!.found } : {}) })) } });
      toast.success(`Stock take #${res.number} saved. Difference ${signed(res.difference)}.`);
      setEntries({}); setNotes(''); setCounting(false);
      qc.invalidateQueries();
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader icon={StockTakeIcon} title="Stock Take" subtitle="Count what is there and see what it is worth"
        actions={<>
          <ImportExport entity="Valuation" headers={['Product', 'SKU', 'Batch', 'Arrived', 'Supplier', 'Left', 'Unit', 'Cost per Unit', 'Value']}
            getRows={() => rows.flatMap((p) => p.batches.map((b) => [p.productName, p.sku, b.batchNumber, b.arrivedAt.slice(0, 10), b.supplierName, b.remaining, p.baseUnit, b.cost, Math.round(b.remaining * b.cost * 100) / 100]))} />
          {can('stocktake', 'create') && !counting && <ActionButton icon={ClipboardCheck} label="Start Counting" short="Count" onClick={() => setCounting(true)} />}
        </>} />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {products && takes ? (<>
          <StatCard icon={ValueIcon} tone="primary" label="Stock value" value={kes(total)} hint="Every batch at its own cost" />
          <StatCard icon={StockTakeIcon} tone={due ? 'accent' : 'default'} label="Last count" value={days === null ? 'Never' : days === 0 ? 'Today' : `${days} day${days === 1 ? '' : 's'} ago`} hint={due ? 'Time to count again' : `Next due in ${DUE_DAYS - days!} day${DUE_DAYS - days! === 1 ? '' : 's'}`} />
          <StatCard icon={InventoryIcon} label="Mixed costs" value={String(rows.filter((p) => hasMixedCosts(p.batches)).length)} hint="Products with batches at different costs" />
          <StatCard icon={CustomersIcon} tone={last && last.difference < 0 ? 'danger' : 'default'} label="Last difference" value={last ? signed(last.difference) : '—'} hint={last ? `Counted by ${last.countedBy}` : undefined} />
        </>) : [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
      </div>

      <div className="relative mb-2"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input className="h-10 pl-9" placeholder="Search products…" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
      <SortChips className="mb-3" sort={sort} onChange={setSort} options={[['productName', 'Name'], ['value', 'Value'], ['currentStock', 'Stock']]} />
      {counting && <p className="mb-3 rounded-2xl bg-secondary p-3 text-sm text-secondary-foreground">Type what you count for each product, in any of its units. Skip a product to leave it as it is. Where batches cost different amounts, check how much of each is left: the oldest is assumed to have sold first.</p>}

      {!products ? <Skeleton className="h-40 rounded-2xl" /> : shown.length === 0 ? (
        <div className="rounded-2xl border bg-card"><EmptyState icon={<InventoryIcon className="h-8 w-8" />} title="No products" text="Add products in Inventory first." /></div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {shown.map((p) => {
            const e = entries[p.id];
            const r = readEntry(e, p);
            const list = e?.batches ?? p.batches;
            const mixed = hasMixedCosts(list);
            const d = r && !r.error ? r.countedValue - r.expectedValue : 0;
            const split = inUnits(p.currentStock, p);
            return (
              <article key={p.id} className={cn('rounded-2xl border bg-card p-3 shadow-sm', r && !r.error && 'ring-2 ring-primary', r?.error && 'ring-2 ring-destructive')}>
                <div className="flex items-center gap-3">
                  <ProductThumb url={p.imageUrl} name={p.productName} className="h-11 w-11 shrink-0" />
                  <div className="min-w-0 flex-1"><p className="truncate font-bold">{p.productName}</p>
                    <p className="text-xs text-muted-foreground">{qty(p.currentStock, p.baseUnit)}{split && ` (${split})`}</p></div>
                  <div className="text-right"><p className="font-display font-semibold">{kes(p.value)}</p>{mixed && <Badge variant="secondary">{list.length} batches</Badge>}</div>
                </div>

                {counting ? (
                  <>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {productUnits(p).map((u) => (
                        <label key={u.level} className="text-xs font-semibold text-muted-foreground">{u.name}{u.size !== 1 && ` (${qty(u.size)} ${p.baseUnit})`}
                          <Input className="mt-1 text-base font-bold text-foreground" inputMode="decimal" placeholder="Count" value={e?.units[u.level] ?? ''} onChange={(ev) => change(p, (x) => withUnits(x, p, u.level, ev.target.value))} />
                        </label>
                      ))}
                    </div>
                    {mixed && (
                      <div className="mt-3 space-y-2 rounded-xl bg-secondary/60 p-2.5">
                        <p className="text-xs font-bold">How much of each batch is left?</p>
                        {list.map((b) => {
                          const full = p.batches.find((x) => x.id === b.id);
                          return (
                            <label key={b.id} className="flex items-center gap-2 text-sm">
                              <span className="min-w-0 flex-1"><b>#{b.batchNumber}</b> at {kes(b.cost)}<span className="block truncate text-xs text-muted-foreground">had {qty(b.remaining, p.baseUnit)}{full?.arrivedAt && ` · ${fmtDate(full.arrivedAt)}`}</span></span>
                              <Input className="h-9 w-24 bg-card text-right font-bold" inputMode="decimal" placeholder={p.baseUnit} aria-label={`Left of batch ${b.batchNumber}`} value={e?.left[b.id] ?? ''} onChange={(ev) => change(p, (x) => ({ ...x, left: { ...x.left, [b.id]: ev.target.value } }))} />
                            </label>
                          );
                        })}
                      </div>
                    )}
                    {r && (
                      <p className="mt-2 flex items-center justify-between gap-2 text-sm">
                        {r.error ? <span className="font-semibold text-destructive">{r.error}</span> : <span>Counted <b>{qty(r.counted, p.baseUnit)}</b> · <b className={d < 0 ? 'text-destructive' : 'text-primary'}>{Math.abs(d) < 0.005 ? 'matches' : signed(d)}</b></span>}
                        <Button size="icon" variant="ghost" className="h-7 w-7" aria-label={`Clear count for ${p.productName}`} title="Clear" onClick={() => clear(p.id)}><RotateCcw className="h-4 w-4" /></Button>
                      </p>
                    )}
                  </>
                ) : mixed && (
                  <div className="mt-3 space-y-1 rounded-xl bg-secondary/60 p-2.5 text-xs">
                    {list.map((b) => <p key={b.id} className="flex justify-between"><span><b>#{b.batchNumber}</b> {qty(b.remaining, p.baseUnit)} at {kes(b.cost)}</span><b>{kes(b.remaining * b.cost)}</b></p>)}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {counting && (
        <div className="above-bar sticky bottom-20 z-20 mt-4 space-y-2 rounded-2xl border bg-card p-3 shadow-lg lg:bottom-4">
          <div className="flex items-center gap-2">
            <p className="min-w-0 flex-1 text-sm"><b>{results.length} counted</b><span className={cn('block font-display text-lg font-semibold', diff < 0 ? 'text-destructive' : 'text-primary')}>{signed(diff)}</span></p>
            <Button variant="ghost" onClick={() => { setEntries({}); setCounting(false); }}>Discard</Button>
            <Button onClick={save} disabled={busy || !results.length}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save count</Button>
          </div>
          {results.length > 0 && <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes (optional), e.g. why stock is short" aria-label="Notes" />}
        </div>
      )}

      {!counting && takes && takes.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-lg font-semibold">Past counts</h2>
          <div className="divide-y rounded-2xl border bg-card shadow-sm">
            {takes.map((t) => (
              <div key={t.id}>
                <button className="flex w-full items-center gap-3 p-3 text-left text-sm" aria-expanded={openTake === t.id} onClick={() => setOpenTake(openTake === t.id ? null : t.id)}>
                  <span className="min-w-0 flex-1"><b>#{t.number} · {fmtDateTime(t.countedAt)}</b><span className="block text-xs text-muted-foreground">{t.countedBy} · {t.products} product{t.products === 1 ? '' : 's'} · worth {kes(t.countedValue)}</span></span>
                  <b className={t.difference < 0 ? 'text-destructive' : 'text-primary'}>{t.difference === 0 ? 'Matched' : signed(t.difference)}</b>
                  <ChevronDown className={cn('h-4 w-4 transition', openTake === t.id && 'rotate-180')} />
                </button>
                {openTake === t.id && (
                  <div className="space-y-1 border-t bg-secondary/40 p-3 text-xs">
                    {t.notes && <p className="mb-2">{t.notes}</p>}
                    {t.lines.map((l, i) => <p key={i} className="flex justify-between gap-3"><span><b>{l.product}</b> {l.batch} · {qty(l.expected, l.unit)} → {qty(l.counted, l.unit)}</span><b className={l.counted < l.expected ? 'text-destructive' : ''}>{signed((l.counted - l.expected) * l.cost)}</b></p>)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
