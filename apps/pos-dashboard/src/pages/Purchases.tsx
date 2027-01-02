import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BellRing, ChevronDown, Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@project/components/ui/badge';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Skeleton } from '@project/components/ui/skeleton';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@project/components/ui/alert-dialog';
import { cn } from '@project/components/lib/utils';
import { cancelPurchase, type PurchaseRow } from '../functions/purchases.functions';
import { ActionButton, bySort, EmptyState, PageHeader, SortChips, StatCard, type Sort, CompFreeze, PhoneFreeze } from '../components/Common';
import { BellIcon, PurchasesIcon, ValueIcon } from '../components/AppIcons';
import ArrivalDialog from '../components/ArrivalDialog';
import CostEditor from '../components/CostEditor';
import ImportExport from '../components/ImportExport';
import PurchaseDialog from '../components/PurchaseDialog';
import { useAccess } from '../lib/access';
import { purchasesQuery } from '../lib/queries';
import { errMsg, fmtDateTime, kes, qty } from '../lib/format';

type SortKey = 'date' | 'supplierName' | 'totalCost' | 'createdBy';
const isOpen = (p: PurchaseRow) => p.status === 'Awaiting Arrival' || p.status === 'Partly Arrived';
const TONE: Record<string, string> = { 'Awaiting Arrival': 'bg-accent text-accent-foreground', 'Partly Arrived': 'bg-sky-400 text-black', Arrived: 'bg-primary text-primary-foreground', Cancelled: 'bg-muted text-foreground' };
const ITEM_TONE: Record<string, string> = { Ordered: 'text-warn', 'In Stock': 'text-primary', Finished: 'text-muted-foreground', 'Not Arrived': 'text-destructive' };

export default function Purchases() {
  const qc = useQueryClient();
  const { can } = useAccess();
  const query = useQuery(purchasesQuery);
  const list = query.data?.purchases ?? null;
  useEffect(() => { if (query.error) toast.error(errMsg(query.error)); }, [query.error]);
  const [adding, setAdding] = useState(false);
  const [confirming, setConfirming] = useState<PurchaseRow | null>(null);
  const [cancelling, setCancelling] = useState<PurchaseRow | null>(null);
  const [show, setShow] = useState<'open' | 'all'>('open');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<Sort<SortKey>>({ key: 'date', dir: -1 });
  const [expanded, setExpanded] = useState<string | null>(null);
  const [notify, setNotify] = useState(() => ('Notification' in window ? Notification.permission : 'denied'));
  const load = () => qc.invalidateQueries();
  const canConfirm = can('purchases', 'edit');

  const open = (list ?? []).filter(isOpen);
  const forMe = open.filter((p) => !p.mine);
  const s = search.trim().toLowerCase();
  const rows = (show === 'open' ? open : list ?? [])
    .filter((p) => !s || `#${p.purchaseNumber} ${p.supplierName} ${p.createdBy} ${p.items.map((i) => i.productName).join(' ')}`.toLowerCase().includes(s))
    .sort(bySort<PurchaseRow, SortKey>(sort));

  const cancel = async () => {
    if (!cancelling) return;
    try { await cancelPurchase({ data: { purchaseId: cancelling.id } }); toast.success(`Purchase order #${cancelling.purchaseNumber} cancelled`); load(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div>
      <PageHeader subtitle="One person buys, someone else confirms what arrived"
        actions={<>
          <ImportExport entity="Purchase Orders" headers={['Purchase Number', 'Date', 'Supplier', 'Status', 'Made By', 'Confirmed By', 'Product', 'Batch', 'Ordered', 'Arrived', 'Unit', 'Cost per Unit', 'Left in Stock', 'Courier Fee', 'Bill', 'Paid']}
            getRows={() => (list ?? []).flatMap((p) => p.items.map((i, n) => [p.purchaseNumber, p.date, p.supplierName, p.status, p.createdBy, p.confirmedBy, i.productName, i.batchNumber, i.ordered, i.arrived, i.unitName, i.unitCost, i.remaining, ...(n ? ['', '', ''] : [p.courierFee, p.billAmount, p.amountPaid])]))} />
          {can('purchases', 'create') && <ActionButton icon={Plus} label="New Order" short="New" onClick={() => setAdding(true)} />}
        </>} />

      <CompFreeze>
      <div className="tiles mb-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
        {list ? (<>
          <StatCard icon={BellIcon} tone={forMe.length && canConfirm ? 'primary' : 'default'} label="For you to confirm" value={canConfirm ? String(forMe.length) : '0'} hint={forMe.length && canConfirm ? 'Check the goods, then tap What arrived?' : 'Nothing is waiting for you'} />
          <StatCard icon={PurchasesIcon} label="On the way" value={String(open.length)} hint={`${open.filter((p) => p.mine).length} made by you`} />
          <StatCard icon={ValueIcon} label="Value on the way" value={kes(open.reduce((a, p) => a + p.items.filter((i) => i.status === 'Ordered').reduce((b, i) => b + i.ordered * i.unitCost, 0), 0))} />
        </>) : [0, 1, 2].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
      </div>
      </CompFreeze>

      {canConfirm && notify === 'default' && (
        <button className="mb-4 flex w-full items-center gap-3 rounded-2xl border border-dashed bg-card p-3 text-left text-sm" onClick={() => Notification.requestPermission().then(setNotify)}>
          <BellRing className="h-5 w-5 shrink-0 text-primary" /><span><b>Turn on notifications</b> on this device to be told about new purchase orders while the app is open.</span>
        </button>
      )}

      <CompFreeze>
      <div className="mb-2 flex gap-2">
        <PhoneFreeze kind="search"><div className="relative flex-1"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input className="h-10 pl-9" placeholder="Search supplier, product, #" value={search} onChange={(e) => setSearch(e.target.value)} /></div></PhoneFreeze>
        <Button className="h-10" variant={show === 'open' ? 'default' : 'outline'} onClick={() => setShow('open')}>Open</Button>
        <Button className="h-10" variant={show === 'all' ? 'default' : 'outline'} onClick={() => setShow('all')}>All</Button>
      </div>
      </CompFreeze>
      <SortChips className="mb-3" sort={sort} onChange={setSort} options={[['date', 'Date'], ['supplierName', 'Supplier'], ['totalCost', 'Cost'], ['createdBy', 'Made by']]} />

      {!list ? <Skeleton className="h-40 rounded-2xl" /> : rows.length === 0 ? (
        <div className="rounded-2xl border bg-card"><EmptyState icon={<PurchasesIcon className="h-8 w-8" />} title={show === 'open' ? 'Nothing on the way' : 'No purchase orders yet'} text="Add an order when you buy stock. A colleague confirms what arrives, and only then does stock go up." /></div>
      ) : (
        <div className="space-y-3">
          {rows.map((p) => {
            const mineToConfirm = isOpen(p) && !p.mine && canConfirm;
            const wide = expanded === p.id;
            return (
              <article key={p.id} className={cn('rounded-2xl border bg-card shadow-sm', mineToConfirm && 'ring-2 ring-accent')}>
                <button className="flex w-full items-center gap-3 p-3 text-left sm:p-4" aria-expanded={wide} onClick={() => setExpanded(wide ? null : p.id)}>
                  <PurchasesIcon className="h-6 w-6 shrink-0 text-primary" />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2"><b>#{p.purchaseNumber} {p.supplierName || 'No supplier'}</b><Badge className={TONE[p.status]}>{p.status}</Badge></span>
                    <span className="block truncate text-xs text-muted-foreground">{p.items.map((i) => i.productName).join(', ')}</span>
                    <span className="block text-xs text-muted-foreground">{p.mine ? 'You' : p.createdBy} · {fmtDateTime(p.date)}</span>
                  </span>
                  <span className="shrink-0 text-right"><span className="block font-display text-lg font-semibold">{kes(p.totalCost)}</span>{p.billed && p.billAmount > 0 && <span className={cn('block text-xs font-bold', p.balance > 0 ? 'text-destructive' : 'text-primary')}>{p.balance > 0 ? (p.amountPaid > 0 ? 'Part paid' : 'Unpaid') : 'Paid'}</span>}</span>
                  <ChevronDown className={cn('h-4 w-4 shrink-0 text-muted-foreground transition', wide && 'rotate-180')} />
                </button>
                {wide && (
                  <div className="divide-y border-t px-3 sm:px-4">
                    {p.items.map((i) => (
                      <div key={i.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2 text-sm">
                        <span><b>{i.productName}</b> <span className="text-xs text-muted-foreground">batch #{i.batchNumber}</span>
                          <span className="block text-xs text-muted-foreground">{qty(i.ordered, i.unitName)} ordered{i.status !== 'Ordered' && ` · ${qty(i.arrived, i.unitName)} arrived`}{i.status === 'In Stock' && ` · ${qty(i.remaining, i.baseUnit)} left`}</span></span>
                        <span className="flex items-center gap-3"><CostEditor batchId={i.id} cost={i.unitCost} unit={i.unitName} unitSize={i.unitSize} canEdit={canConfirm && (i.status === 'Ordered' || i.status === 'In Stock')} onSaved={load} />
                          <span className={cn('text-xs font-bold', ITEM_TONE[i.status])}>{i.status === 'Ordered' ? 'On the way' : i.status}</span></span>
                      </div>
                    ))}
                    {p.courierFee > 0 && <p className="flex justify-between gap-4 py-2 text-sm"><span><b>Courier fee</b>{p.courierPaidApart && <span className="block text-xs text-muted-foreground">Paid to the courier, not on the supplier’s bill</span>}</span>{kes(p.courierFee)}</p>}
                    {p.billed && <p className="flex justify-between gap-4 py-2 text-sm"><b>Supplier’s bill</b><span className="text-right">{kes(p.billAmount)}<span className="block text-xs text-muted-foreground">{p.balance > 0 ? `${kes(p.balance)} to pay` : p.balance < 0 ? `${kes(-p.balance)} overpaid` : p.billAmount ? 'Paid' : 'Nothing due'}</span></span></p>}
                    {p.notes && <p className="py-2 text-sm">{p.notes}</p>}
                    {p.confirmedBy && <p className="py-2 text-xs text-muted-foreground">Last confirmed by {p.confirmedBy} · {fmtDateTime(p.confirmedAt)}</p>}
                  </div>
                )}
                {isOpen(p) && (mineToConfirm || p.mine || can('purchases', 'delete')) && (
                  <div className="flex flex-wrap items-center gap-2 border-t p-3 sm:px-4">
                    {mineToConfirm && <Button onClick={() => setConfirming(p)}>What arrived?</Button>}
                    {p.mine && <span className="flex-1 text-xs text-muted-foreground">Waiting for a colleague to confirm what arrived.</span>}
                    <Button variant="ghost" size="sm" className="ml-auto text-destructive" onClick={() => setCancelling(p)}>Cancel order</Button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <PurchaseDialog open={adding} onClose={() => setAdding(false)} onSaved={load} />
      <ArrivalDialog purchase={confirming} onClose={() => setConfirming(null)} onSaved={load} />
      <AlertDialog open={!!cancelling} onOpenChange={(o) => !o && setCancelling(null)}>
        <AlertDialogContent className="w-[calc(100%-2rem)] rounded-2xl">
          <AlertDialogHeader><AlertDialogTitle>Cancel purchase order #{cancelling?.purchaseNumber}?</AlertDialogTitle>
            <AlertDialogDescription>Items still on the way are marked Not Arrived. Anything already confirmed stays in stock.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Keep it</AlertDialogCancel><AlertDialogAction onClick={cancel}>Cancel order</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
