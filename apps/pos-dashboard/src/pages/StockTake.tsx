import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ClipboardCheck, FileDown, Loader2, PackagePlus, RotateCcw, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@project/components/ui/badge';
import { Button } from '@project/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { Input } from '@project/components/ui/input';
import { Skeleton } from '@project/components/ui/skeleton';
import { cn } from '@project/components/lib/utils';
import type { CatalogProduct } from '../functions/getCatalog.functions';
import { downloadVariance } from '../functions/downloadVariance.functions';
import type { PurchaseRow } from '../functions/purchases.functions';
import { saveStockTake, type StockTakeRow } from '../functions/stockTake.functions';
import ArrivalDialog from '../components/ArrivalDialog';
import { ActionButton, bySort, EmptyState, PageHeader, SortChips, StatCard, type Sort, CompFreeze, PhoneFreeze } from '../components/Common';
import { CustomersIcon, InventoryIcon, StockTakeIcon, ValueIcon } from '../components/AppIcons';
import ImportExport from '../components/ImportExport';
import PurchaseDialog from '../components/PurchaseDialog';
import SortTable, { type Col } from '../components/SortTable';
import VarianceReport from '../components/VarianceReport';
import { ProductThumb } from '../components/ViewToggle';
import { useAccess } from '../lib/access';
import { hasMixedCosts } from '../lib/batchMath';
import { catalogQuery, purchasesQuery, stockTakesQuery } from '../lib/queries';
import { readEntry, startEntry, withUnits, type CountEntry } from '../lib/stockCount';
import { inUnits, productUnits } from '../lib/units';
import { signedKes as signed, varianceRows } from '../lib/variance';
import { errMsg, fmtDate, fmtDateTime, kes, qty } from '../lib/format';

type Row = CatalogProduct & { value: number };
type SortKey = 'productName' | 'value' | 'currentStock';
const DRAFT = 'sayari-stock-take';
/** A count is due again after a week: fresh produce moves fast. */
const DUE_DAYS = 7;
const PAST: Col<StockTakeRow>[] = [
  { key: 'countedAt', label: 'Counted', show: (t) => <b>{fmtDateTime(t.countedAt)}</b> },
  { key: 'difference', label: 'Net variance', num: true, show: (t) => <b className={t.difference < 0 ? 'text-destructive' : 'text-primary'}>{t.difference === 0 ? 'Matched' : signed(t.difference)}</b> },
  { key: 'expectedValue', label: 'Expected', num: true, show: (t) => kes(t.expectedValue) },
  { key: 'countedValue', label: 'Counted value', num: true, show: (t) => kes(t.countedValue) },
  { key: 'products', label: 'Products', num: true, show: (t) => t.products },
  { key: 'countedBy', label: 'Counted by', show: (t) => t.countedBy },
  { key: 'number', label: 'Check', num: true, show: (t) => `#${t.number}` },
];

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
  const [reviewing, setReviewing] = useState(false);
  const [receiving, setReceiving] = useState(false);
  const [confirming, setConfirming] = useState<PurchaseRow | null>(null);
  const [printing, setPrinting] = useState(false);
  const canReceive = can('purchases', 'edit');
  const orders = useQuery({ ...purchasesQuery, enabled: canReceive && can('purchases') }).data?.purchases ?? [];
  const waiting = orders.filter((p) => !p.mine && (p.status === 'Awaiting Arrival' || p.status === 'Partly Arrived'));
  const report = takes?.find((t) => t.id === openTake);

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
  /** What was counted so far, as a variance report to check before stock changes. */
  const review = varianceRows(results.filter((x) => !x.r!.error).flatMap(({ p, r }) => r!.batches.length
    ? r!.batches.map((b) => ({ product: p.productName, unit: p.baseUnit, cost: entries[p.id].batches.find((x) => x.id === b.batchId)?.cost ?? 0, expected: b.expected, counted: b.counted }))
    : [{ product: p.productName, unit: p.baseUnit, cost: p.costPrice, expected: 0, counted: r!.found }]));
  const toReview = () => (bad.length ? toast.error(`${bad[0].p.productName}: ${bad[0].r!.error}`) : setReviewing(true));
  const pdf = async (id: string) => {
    setPrinting(true);
    try { window.open((await downloadVariance({ data: { id } })).url, '_blank'); } catch (e) { toast.error(errMsg(e)); } finally { setPrinting(false); }
  };
  const clear = (id: string) => setEntries(({ [id]: _, ...rest }) => rest);

  const save = async () => {
    if (bad.length) return toast.error(`${bad[0].p.productName}: ${bad[0].r!.error}`);
    setBusy(true);
    try {
      const res = await saveStockTake({ data: { notes, products: results.map(({ p, r }) => ({ productId: p.id, batches: r!.batches, ...(r!.found ? { found: r!.found } : {}) })) } });
      toast.success(`Stock check #${res.number} saved and stock updated. Net variance ${signed(res.difference)}.`);
      setEntries({}); setNotes(''); setCounting(false); setReviewing(false);
      await qc.invalidateQueries();
      setOpenTake(res.id);
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader subtitle="Count your stock, see the variance and receive items"
        actions={<>
          <ImportExport entity="Valuation" headers={['Product', 'SKU', 'Batch', 'Arrived', 'Supplier', 'Left', 'Unit', 'Cost per Unit', 'Value']}
            getRows={() => rows.flatMap((p) => p.batches.map((b) => [p.productName, p.sku, b.batchNumber, b.arrivedAt.slice(0, 10), b.supplierName, b.remaining, p.baseUnit, b.cost, Math.round(b.remaining * b.cost * 100) / 100]))} />
          {canReceive && <ActionButton icon={PackagePlus} label="Receive Items" short="Receive" variant="outline" onClick={() => setReceiving(true)} />}
          {can('stocktake', 'create') && !counting && <ActionButton icon={ClipboardCheck} label="Start Counting" short="Count" onClick={() => setCounting(true)} />}
        </>} />

      <CompFreeze>
      <div className="tiles mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {products && takes ? (<>
          <StatCard icon={ValueIcon} tone="primary" label="Stock value" value={kes(total)} hint="Every batch at its own cost" />
          <StatCard icon={StockTakeIcon} tone={due ? 'accent' : 'default'} label="Last check" value={days === null ? 'Never' : days === 0 ? 'Today' : `${days} day${days === 1 ? '' : 's'} ago`} hint={due ? 'Time to count again' : `Next due in ${DUE_DAYS - days!} day${DUE_DAYS - days! === 1 ? '' : 's'}`} />
          <StatCard icon={InventoryIcon} label="Mixed costs" value={String(rows.filter((p) => hasMixedCosts(p.batches)).length)} hint="Products with batches at different costs" />
          <StatCard icon={CustomersIcon} tone={last && last.difference < 0 ? 'danger' : 'default'} label="Last variance" value={last ? signed(last.difference) : '—'} hint={last ? `Counted by ${last.countedBy}` : undefined} />
        </>) : [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
      </div>
      </CompFreeze>

      <CompFreeze><PhoneFreeze kind="search"><div className="relative mb-2"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input className="h-10 pl-9" placeholder="Search products…" value={search} onChange={(e) => setSearch(e.target.value)} /></div></PhoneFreeze></CompFreeze>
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
            <Button onClick={toReview} disabled={!results.length}>Review variance</Button>
          </div>
        </div>
      )}

      {!counting && takes && takes.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-1 text-lg font-semibold">Variance reports</h2>
          <p className="mb-2 text-xs text-muted-foreground">One for every stock check. Tap a row to open it.</p>
          <SortTable rows={takes} cols={PAST} start={{ key: 'countedAt', dir: -1 }} onRow={(t) => setOpenTake(t.id)} />
        </section>
      )}

      {/* Before stock changes: what is missing and what is extra. */}
      <Dialog open={reviewing} onOpenChange={setReviewing}>
        <DialogContent className="max-h-[92dvh] w-[calc(100%-1rem)] overflow-y-auto rounded-2xl p-4 sm:max-w-3xl sm:p-6">
          <DialogHeader><DialogTitle>Review variance</DialogTitle><DialogDescription>Check the differences. Stock changes only when you tap Update stock.</DialogDescription></DialogHeader>
          <VarianceReport rows={review} />
          <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes (optional), e.g. why stock is short" aria-label="Notes" />
          <DialogFooter className="flex-row gap-2">
            <Button variant="outline" className="flex-1 sm:flex-none" onClick={() => setReviewing(false)}>Keep counting</Button>
            <Button className="flex-1 sm:flex-none" onClick={save} disabled={busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Update stock</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!report} onOpenChange={(o) => !o && setOpenTake(null)}>
        <DialogContent className="max-h-[92dvh] w-[calc(100%-1rem)] overflow-y-auto rounded-2xl p-4 sm:max-w-3xl sm:p-6">
          {report && (<>
            <DialogHeader><DialogTitle>Variance report #{report.number}</DialogTitle><DialogDescription>{fmtDateTime(report.countedAt)} · counted by {report.countedBy}</DialogDescription></DialogHeader>
            {report.notes && <p className="rounded-xl bg-secondary p-3 text-sm">{report.notes}</p>}
            <VarianceReport rows={varianceRows(report.lines)} />
            <DialogFooter className="flex-row flex-wrap justify-end gap-2">
              <ImportExport entity={`Variance Report ${report.number}`} headers={['Product', 'Unit', 'Expected', 'Counted', 'Variance', 'Variance %', 'Variance Value']}
                getRows={() => varianceRows(report.lines).map((r) => [r.product, r.unit, r.expected, r.counted, r.variance, r.expected ? Math.round(r.pct * 10) / 10 : '', r.value])} />
              <ActionButton icon={FileDown} label="Download PDF" short="PDF" busy={printing} onClick={() => pdf(report.id)} />
            </DialogFooter>
          </>)}
        </DialogContent>
      </Dialog>

      <PurchaseDialog receive open={receiving} waiting={waiting} onConfirm={(p) => { setReceiving(false); setConfirming(p); }} onClose={() => setReceiving(false)} onSaved={() => qc.invalidateQueries()} />
      <ArrivalDialog purchase={confirming} onClose={() => setConfirming(null)} onSaved={() => qc.invalidateQueries()} />
    </div>
  );
}
