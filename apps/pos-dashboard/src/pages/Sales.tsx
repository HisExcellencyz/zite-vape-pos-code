import { useEffect, useState } from 'react';
import { Search, ArrowUpDown } from 'lucide-react';
import { useDebounce } from 'use-debounce';
import { getSales, type GetSalesOutputType } from '../functions/getSales.functions';
import { getSaleItems, type GetSaleItemsOutputType } from '../functions/getSaleItems.functions';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Badge } from '@project/components/ui/badge';
import { Skeleton } from '@project/components/ui/skeleton';
import { DatePicker } from '@project/components/ui/date-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@project/components/ui/table';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@project/components/ui/sheet';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { salesQuery } from '../lib/queries';
import { PageHeader, EmptyState, RowCard, CompFreeze, PhoneFreeze } from '../components/Common';
import { SalesIcon } from '../components/AppIcons';
import { kes, qty, fmtDateTime, errMsg } from '../lib/format';
import ImportExport from '../components/ImportExport';

type Sale = GetSalesOutputType['sales'][0];

function SaleSheet({ sale, onClose }: { sale: Sale | null; onClose: () => void }) {
  const [items, setItems] = useState<GetSaleItemsOutputType['items'] | null>(null);
  useEffect(() => {
    if (!sale) return;
    setItems(null);
    getSaleItems({ data: { saleId: sale.id } }).then((r) => setItems(r.items)).catch((e) => toast.error(errMsg(e)));
  }, [sale]);
  return (
    <Sheet open={!!sale} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        {sale && (<>
          <SheetHeader><SheetTitle className="font-display text-2xl">Receipt #{sale.receiptNumber}</SheetTitle></SheetHeader>
          <p className="text-sm text-muted-foreground">{fmtDateTime(sale.saleDate)} · {sale.customerName} · {sale.paymentMethod}</p>
          <div className="mt-4 divide-y rounded-lg border">
            {!items ? <Skeleton className="m-3 h-24" /> : items.map((i) => (
              <div key={i.id} className="flex justify-between gap-2 p-3 text-sm">
                <div><p className="font-semibold">{i.quantity} × {i.unitName} · {i.productName}</p>
                  <p className="text-xs text-muted-foreground">{kes(i.unitPrice)} each · −{qty(i.baseQuantity, i.baseUnit)} from stock</p></div>
                <span className="font-bold">{kes(i.lineTotal)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between font-display text-xl font-semibold"><span>Total</span><span>{kes(sale.totalAmount)}</span></div>
        </>)}
      </SheetContent>
    </Sheet>
  );
}

export default function Sales() {
  const [search, setSearch] = useState('');
  const [debounced] = useDebounce(search, 350);
  const [method, setMethod] = useState('all');
  const [from, setFrom] = useState<Date | undefined>();
  const [to, setTo] = useState<Date | undefined>();
  const [page, setPage] = useState(0);
  const [dir, setDir] = useState<'asc' | 'desc'>('desc');
  const [open, setOpen] = useState<Sale | null>(null);

  useEffect(() => { setPage(0); }, [debounced, method, from, to]);
  const query = useQuery(salesQuery({
    search: debounced, paymentMethod: method === 'all' ? '' : method, page, sortDir: dir,
    from: from ? new Date(from.getFullYear(), from.getMonth(), from.getDate()).toISOString() : undefined,
    to: to ? new Date(to.getFullYear(), to.getMonth(), to.getDate() + 1).toISOString() : undefined,
  }));
  const data: GetSalesOutputType | null = query.data ?? null;
  useEffect(() => { if (query.error) toast.error(errMsg(query.error)); }, [query.error]);

  const filters = () => ({
    search: debounced, paymentMethod: method === 'all' ? '' : method, sortDir: dir,
    from: from ? new Date(from.getFullYear(), from.getMonth(), from.getDate()).toISOString() : undefined,
    to: to ? new Date(to.getFullYear(), to.getMonth(), to.getDate() + 1).toISOString() : undefined,
  });
  const exportRows = async () => {
    const out: (string | number)[][] = [];
    for (let p = 0; p < 200; p++) {
      const r = await getSales({ data: { ...filters(), page: p } });
      r.sales.forEach((s) => out.push([s.receiptNumber, new Date(s.saleDate).toISOString(), s.customerName, s.paymentMethod, s.totalAmount]));
      if ((p + 1) * 25 >= r.total) break;
    }
    return out;
  };
  const pages = data ? Math.max(1, Math.ceil(data.total / 25)) : 1;

  return (
    <div>
      <PageHeader subtitle={data ? `${data.total} sales` : 'Every completed transaction'}
        actions={<ImportExport entity="Sales" headers={['Receipt Number', 'Sale Date', 'Customer', 'Payment Method', 'Total Amount']} getRows={exportRows} />} />
      <CompFreeze>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <PhoneFreeze kind="search"><div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search by customer or receipt #" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div></PhoneFreeze>
        <Select value={method} onValueChange={setMethod}>
          <SelectTrigger className="w-full sm:w-44"><SelectValue /></SelectTrigger>
          <SelectContent>{['all', 'Cash', 'Mobile Payment', 'Store Credit'].map((m) => <SelectItem key={m} value={m}>{m === 'all' ? 'All payments' : m}</SelectItem>)}</SelectContent>
        </Select>
        <PhoneFreeze kind="dates">
        <div className="min-w-0 flex-1 sm:w-40 sm:flex-none"><DatePicker value={from} onChange={setFrom} /></div>
        <div className="min-w-0 flex-1 sm:w-40 sm:flex-none"><DatePicker value={to} onChange={setTo} /></div>
        {(from || to) && <Button variant="ghost" size="sm" onClick={() => { setFrom(undefined); setTo(undefined); }}>Clear dates</Button>}
        </PhoneFreeze>
      </div>
      </CompFreeze>
      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        {!data ? <div className="space-y-2 p-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-10" />)}</div> : data.sales.length === 0 ? (
          <EmptyState icon={<SalesIcon className="h-8 w-8" />} title="No sales found" text="Completed sales from the POS appear here." />
        ) : (<>
          <div className="divide-y md:hidden">
            {data.sales.map((s) => <RowCard key={s.id} onClick={() => setOpen(s)} title={`#${s.receiptNumber} · ${s.customerName}`} sub={fmtDateTime(s.saleDate)} value={kes(s.totalAmount)} note={s.paymentMethod === 'Store Credit' ? <b className="text-warn">Store Credit</b> : s.paymentMethod} />)}
          </div>
          <Table className="hidden md:table">
            <TableHeader><TableRow>
              <TableHead>Receipt</TableHead>
              <TableHead><button className="flex items-center gap-1" onClick={() => setDir(dir === 'desc' ? 'asc' : 'desc')}>Date / Time<ArrowUpDown className="h-3 w-3" /></button></TableHead>
              <TableHead>Customer</TableHead><TableHead>Payment</TableHead><TableHead className="text-right">Total</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {data.sales.map((s) => (
                <TableRow key={s.id} className="cursor-pointer" onClick={() => setOpen(s)}>
                  <TableCell className="font-mono">#{s.receiptNumber}</TableCell>
                  <TableCell>{fmtDateTime(s.saleDate)}</TableCell>
                  <TableCell>{s.customerName}</TableCell>
                  <TableCell><Badge variant={s.paymentMethod === 'Store Credit' ? 'default' : 'secondary'}>{s.paymentMethod}</Badge></TableCell>
                  <TableCell className="text-right font-semibold">{kes(s.totalAmount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </>)}
      </div>
      <div className="mt-3 flex items-center justify-end gap-2 text-sm">
        <span className="text-muted-foreground">Page {page + 1} of {pages}</span>
        <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button>
        <Button size="sm" variant="outline" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Next</Button>
      </div>
      <SaleSheet sale={open} onClose={() => setOpen(null)} />
    </div>
  );
}
