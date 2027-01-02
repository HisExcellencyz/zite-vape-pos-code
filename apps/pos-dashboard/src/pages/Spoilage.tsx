import { useEffect, useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { getSpoilage, type GetSpoilageOutputType } from '../functions/getSpoilage.functions';
import { getCatalog, type GetCatalogOutputType } from '../functions/getCatalog.functions';
import { logSpoilage } from '../functions/logSpoilage.functions';
import { importSpoilage } from '../functions/importSpoilage.functions';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Badge } from '@project/components/ui/badge';
import { Skeleton } from '@project/components/ui/skeleton';
import { DatePicker } from '@project/components/ui/date-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@project/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@project/components/ui/dialog';
import { toast } from 'sonner';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { catalogQuery, spoilageQuery } from '../lib/queries';
import { ActionButton, PageHeader, StatCard, EmptyState, RowCard, CompFreeze, PhoneFreeze } from '../components/Common';
import { SpoilageIcon } from '../components/AppIcons';
import { kes, qty, fmtDate, errMsg, toDateStr } from '../lib/format';
import ImportExport from '../components/ImportExport';
import { planTake } from '../lib/batchMath';

const REASONS = ['Spoilage', 'Transit Damage', 'Over-ripe'] as const;
type Product = GetCatalogOutputType['products'][0];

function LogDialog({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: () => void }) {
  const products: Product[] = useQuery(catalogQuery).data?.products ?? [];
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState<(typeof REASONS)[number]>('Spoilage');
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setProductId(''); setQuantity(''); setReason('Spoilage'); setDate(new Date()); setError('');
  }, [open]);

  const p = products.find((x) => x.id === productId);
  const q = Number(quantity);

  const submit = async () => {
    if (!p) return setError('Choose a product');
    if (!(q > 0)) return setError('Quantity must be above 0');
    if (q > p.currentStock) return setError(`Only ${qty(p.currentStock, p.baseUnit)} in stock`);
    if (!date) return setError('Choose a date');
    setBusy(true);
    try {
      const r = await logSpoilage({ data: { productId: p.id, quantity: q, reason, date: toDateStr(date) } });
      toast.success(`Logged · ${kes(r.lostValue)} lost`);
      onSaved(); onClose();
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Log waste</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1"><Label>Product</Label>
            <Select value={productId} onValueChange={setProductId}>
              <SelectTrigger><SelectValue placeholder="Choose product" /></SelectTrigger>
              <SelectContent>{products.map((x) => <SelectItem key={x.id} value={x.id}>{x.productName} ({qty(x.currentStock, x.baseUnit)})</SelectItem>)}</SelectContent>
            </Select></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label>Quantity lost ({p?.baseUnit ?? 'base unit'})</Label><Input type="number" step="any" value={quantity} onChange={(e) => setQuantity(e.target.value)} /></div>
            <div className="space-y-1"><Label>Date</Label><DatePicker value={date} onChange={setDate} /></div>
          </div>
          <div className="grid grid-cols-3 gap-2">{REASONS.map((r) => <Button key={r} size="sm" variant={reason === r ? 'default' : 'outline'} onClick={() => setReason(r)}>{r}</Button>)}</div>
          {p && q > 0 && q <= p.currentStock && <p className="rounded-lg bg-secondary p-3 text-xs">Lost value at cost, oldest batch first: <b>{kes(planTake(p.batches, q).cost)}</b></p>}
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Log waste</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function Spoilage() {
  const [reason, setReason] = useState('all');
  const [from, setFrom] = useState<Date | undefined>(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [to, setTo] = useState<Date | undefined>();
  const [logging, setLogging] = useState(false);
  const [page, setPage] = useState(0);

  const queryClient = useQueryClient();
  const query = useQuery(spoilageQuery({ reason: reason === 'all' ? '' : reason, from: from ? toDateStr(from) : undefined, to: to ? toDateStr(to) : undefined }));
  const data: GetSpoilageOutputType | null = query.data ?? null;
  useEffect(() => { if (query.error) toast.error(errMsg(query.error)); }, [query.error]);
  const load = () => { queryClient.invalidateQueries(); };
  useEffect(() => { setPage(0); }, [reason, from, to]);

  const rows = data?.entries.slice(page * 25, page * 25 + 25) ?? [];

  return (
    <div>
      <PageHeader subtitle="Waste is valued at cost and counted in the P&L"
        actions={<>
          <ImportExport entity="Spoilage" headers={['Date', 'SKU', 'Product Name', 'Quantity', 'Base Unit', 'Reason', 'Lost Value']}
            example={[[toDateStr(new Date()), 'FR-TOM', 'Tomatoes', 6, 'kg', 'Over-ripe', '']]}
            getRows={() => (data?.entries ?? []).map((e) => [e.date, '', e.productName, e.quantityLost, e.baseUnit, e.reason, e.lostValue])}
            onImport={async (rows) => {
              const r = await importSpoilage({ data: { rows: rows.map((x) => ({ sku: x['sku'] ?? '', productName: x['product name'] ?? '', quantity: Number(x['quantity']) || 0, reason: x['reason'] ?? 'Spoilage', date: x['date'] ?? '' })) } });
              load();
              if (r.problems.length) toast.warning(r.problems.join('\n'));
              return `${r.created} entries logged${r.skipped ? `, ${r.skipped} skipped` : ''}`;
            }} />
          <ActionButton icon={Plus} label="Log Waste" short="Add" onClick={() => setLogging(true)} />
        </>} />
      <CompFreeze>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {['all', ...REASONS].map((r) => <Button key={r} size="sm" variant={reason === r ? 'default' : 'outline'} onClick={() => setReason(r)}>{r === 'all' ? 'All reasons' : r}</Button>)}
        <PhoneFreeze kind="dates">
        <div className="min-w-0 flex-1 sm:w-40 sm:flex-none"><DatePicker value={from} onChange={setFrom} /></div>
        <div className="min-w-0 flex-1 sm:w-40 sm:flex-none"><DatePicker value={to} onChange={setTo} /></div>
        {(from || to) && <Button variant="ghost" size="sm" onClick={() => { setFrom(undefined); setTo(undefined); }}>All dates</Button>}
        </PhoneFreeze>
      </div>
      <div className="tiles mb-4 grid grid-cols-2 gap-3 sm:mb-6 sm:grid-cols-3 sm:gap-4">
        {data ? (<>
          <div className="col-span-2 sm:col-span-1"><StatCard icon={SpoilageIcon} label="Total lost" value={kes(data.totalLost)} tone="danger" hint={`${data.entries.length} entries`} /></div>
          <StatCard label="Top reason" value={data.topReason ?? '—'} />
          <StatCard label="Most wasted" value={data.topProduct ?? '—'} />
        </>) : [0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />)}
      </div>
      </CompFreeze>
      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        {!data ? <Skeleton className="m-4 h-32" /> : data.entries.length === 0 ? (
          <EmptyState icon={<SpoilageIcon className="h-8 w-8" />} title="No waste logged" text="Nothing matches these filters." />
        ) : (<>
          <div className="divide-y md:hidden">
            {rows.map((e) => <RowCard key={e.id} title={e.productName} sub={`${fmtDate(e.date)} · ${e.reason}`} value={<span className="text-destructive">{kes(e.lostValue)}</span>} note={qty(e.quantityLost, e.baseUnit)} />)}
          </div>
          <Table className="hidden md:table">
            <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Product</TableHead><TableHead>Quantity Lost</TableHead><TableHead>Reason</TableHead><TableHead className="text-right">Lost Value</TableHead></TableRow></TableHeader>
            <TableBody>
              {rows.map((e) => (
                <TableRow key={e.id}>
                  <TableCell>{fmtDate(e.date)}</TableCell>
                  <TableCell className="font-semibold">{e.productName}</TableCell>
                  <TableCell>{qty(e.quantityLost, e.baseUnit)}</TableCell>
                  <TableCell><Badge variant="secondary">{e.reason}</Badge></TableCell>
                  <TableCell className="text-right font-semibold text-destructive">{kes(e.lostValue)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </>)}
      </div>
      {data && data.entries.length > 25 && (
        <div className="mt-3 flex justify-end gap-2">
          <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button>
          <Button size="sm" variant="outline" disabled={(page + 1) * 25 >= data.entries.length} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}
      <LogDialog open={logging} onClose={() => setLogging(false)} onSaved={load} />
    </div>
  );
}
