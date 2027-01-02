import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { Plus, Search, HandCoins, ArrowUpDown } from 'lucide-react';
import { getCustomers, type GetCustomersOutputType } from '../functions/getCustomers.functions';
import { importCustomers } from '../functions/importCustomers.functions';
import ImportExport from '../components/ImportExport';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Badge } from '@project/components/ui/badge';
import { Skeleton } from '@project/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@project/components/ui/table';
import { toast } from 'sonner';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { customersQuery } from '../lib/queries';
import { ActionButton, PageHeader, EmptyState, RowCard, SortChips, CompFreeze, PhoneFreeze } from '../components/Common';
import { CustomersIcon } from '../components/AppIcons';
import CustomerDialog from '../components/CustomerDialog';
import PaymentDialog from '../components/PaymentDialog';
import CustomerSheet from '../components/CustomerSheet';
import { kes, errMsg, AGING_LABEL } from '../lib/format';

type Customer = GetCustomersOutputType['customers'][0];
type SortKey = 'customerName' | 'creditLimit' | 'outstandingDebt';
const PAGE = 20;

export default function Customers() {
  const navigate = useNavigate();
  const aging = useSearch({ from: '/_app/customers' }).aging ?? 'all';
  const queryClient = useQueryClient();
  const query = useQuery(customersQuery);
  const list = query.data?.customers ?? null;
  useEffect(() => { if (query.error) toast.error(errMsg(query.error)); }, [query.error]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'customerName', dir: 1 });
  const [page, setPage] = useState(0);
  const [adding, setAdding] = useState(false);
  const [paying, setPaying] = useState<Customer | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const load = () => { queryClient.invalidateQueries(); };

  const rows = useMemo(() => {
    const s = search.toLowerCase();
    return (list ?? [])
      .filter((c) => (aging === 'all' || c.aging === aging) && (c.customerName.toLowerCase().includes(s) || c.phoneNumber.includes(s)))
      .sort((a, b) => (a[sort.key] > b[sort.key] ? 1 : a[sort.key] < b[sort.key] ? -1 : 0) * sort.dir);
  }, [list, search, aging, sort]);
  const totalOwed = (list ?? []).reduce((a, c) => a + c.outstandingDebt, 0);
  const open = list?.find((c) => c.id === openId) ?? null;

  const Th = ({ k, children }: { k: SortKey; children: string }) => (
    <TableHead><button className="flex items-center gap-1" onClick={() => setSort((s) => ({ key: k, dir: s.key === k ? (-s.dir as 1 | -1) : 1 }))}>{children}<ArrowUpDown className="h-3 w-3" /></button></TableHead>
  );

  return (
    <div>
      <PageHeader subtitle={list ? `Total outstanding: ${kes(totalOwed)}` : 'Credit limits and repayments'}
        actions={<>
          <ImportExport entity="Customers" headers={['Customer Name', 'Phone Number', 'Credit Limit', 'Notes', 'Outstanding Debt', 'Debt Since']}
            example={[['Mama Wanjiku', '0712345678', 10000, 'Market stall 14', '', '']]}
            getRows={() => (list ?? []).map((c) => [c.customerName, c.phoneNumber, c.creditLimit, c.notes, c.outstandingDebt, c.debtSince])}
            onImport={async (rows) => {
              const r = await importCustomers({ data: { rows: rows.map((x) => ({ customerName: x['customer name'] ?? '', phoneNumber: x['phone number'] ?? '', creditLimit: Number(x['credit limit']) || 0, notes: x['notes'] ?? '' })) } });
              load();
              return `${r.created} added, ${r.updated} updated${r.skipped ? `, ${r.skipped} skipped` : ''}`;
            }} />
          <ActionButton icon={Plus} label="Add Customer" short="Add" onClick={() => setAdding(true)} />
        </>} />
      <CompFreeze>
      <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:gap-2">
        <PhoneFreeze kind="search"><div className="relative min-w-[180px] flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search name or phone…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
        </div></PhoneFreeze>
        {['all', '0-7', '8-15', '16-29', '30+'].map((b) => (
          <Button key={b} size="sm" className="shrink-0" variant={aging === b ? 'default' : 'outline'} onClick={() => { navigate({ to: '/customers', search: b === 'all' ? {} : { aging: b } }); setPage(0); }}>
            {b === 'all' ? 'All' : AGING_LABEL[b]}
          </Button>
        ))}
      </div>
      </CompFreeze>
      <SortChips className="mb-3 md:hidden" sort={sort} onChange={setSort} options={[['customerName', 'Name'], ['outstandingDebt', 'Owes'], ['creditLimit', 'Limit']]} />
      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        {!list ? <div className="space-y-2 p-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-10" />)}</div> : rows.length === 0 ? (
          <EmptyState icon={<CustomersIcon className="h-8 w-8" />} title="No customers" text="Add credit customers to sell on store credit." />
        ) : (<>
          <div className="divide-y md:hidden">
            {rows.slice(page * PAGE, page * PAGE + PAGE).map((c) => (
              <RowCard key={c.id} onClick={() => setOpenId(c.id)} title={c.customerName} sub={c.phoneNumber}
                value={<span className={c.aging === '30+' ? 'text-destructive' : ''}>{kes(c.outstandingDebt)}</span>} note={c.aging ? AGING_LABEL[c.aging] : `limit ${kes(c.creditLimit)}`}>
                <Button size="icon" variant="outline" className="shrink-0" title="Record payment" aria-label={`Record payment from ${c.customerName}`} disabled={c.outstandingDebt <= 0} onClick={() => setPaying(c)}><HandCoins className="h-5 w-5" /></Button>
              </RowCard>
            ))}
          </div>
          <Table className="hidden md:table">
            <TableHeader><TableRow><Th k="customerName">Customer</Th><TableHead>Phone</TableHead><Th k="creditLimit">Credit Limit</Th><Th k="outstandingDebt">Outstanding</Th><TableHead>Aging</TableHead><TableHead /></TableRow></TableHeader>
            <TableBody>
              {rows.slice(page * PAGE, page * PAGE + PAGE).map((c) => (
                <TableRow key={c.id} className="cursor-pointer" onClick={() => setOpenId(c.id)}>
                  <TableCell className="font-semibold">{c.customerName}</TableCell>
                  <TableCell>{c.phoneNumber}</TableCell>
                  <TableCell>{kes(c.creditLimit)}</TableCell>
                  <TableCell className="font-semibold">{kes(c.outstandingDebt)}</TableCell>
                  <TableCell>{c.aging ? <Badge className={c.aging === '30+' ? 'bg-destructive text-destructive-foreground' : ''} variant={c.aging === '30+' ? 'default' : 'secondary'}>{AGING_LABEL[c.aging]}</Badge> : <span className="text-muted-foreground">—</span>}</TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="ghost" className="text-primary" disabled={c.outstandingDebt <= 0} onClick={(e) => { e.stopPropagation(); setPaying(c); }}>Record payment</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </>)}
      </div>
      {rows.length > PAGE && (
        <div className="mt-3 flex items-center justify-end gap-2 text-sm">
          <span className="text-muted-foreground">Page {page + 1} of {Math.ceil(rows.length / PAGE)}</span>
          <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button>
          <Button size="sm" variant="outline" disabled={(page + 1) * PAGE >= rows.length} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}
      <CustomerDialog open={adding} onClose={() => setAdding(false)} onSaved={load} />
      <PaymentDialog customer={paying} onClose={() => setPaying(null)} onSaved={load} />
      <CustomerSheet customer={open} onClose={() => setOpenId(null)} onChanged={load} onPay={(c) => setPaying(c)} />
    </div>
  );
}
