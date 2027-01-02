import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { HandCoins, Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Skeleton } from '@project/components/ui/skeleton';
import type { SupplierRow } from '../functions/suppliers.functions';
import { ActionButton, EmptyState, PageHeader, StatCard, CompFreeze, PhoneFreeze } from '../components/Common';
import { ExpensesIcon, MoneyIcon, SuppliersIcon } from '../components/AppIcons';
import ImportExport from '../components/ImportExport';
import PaySupplierDialog, { type Paying } from '../components/PaySupplierDialog';
import SortTable, { type Col } from '../components/SortTable';
import SupplierDialog from '../components/SupplierDialog';
import SupplierSheet from '../components/SupplierSheet';
import { useAccess } from '../lib/access';
import { suppliersQuery } from '../lib/queries';
import { errMsg, fmtDate, kes } from '../lib/format';

/** Who the stock is bought from, and what each of them is still owed. Bills come from the purchases by themselves. */
export default function Suppliers() {
  const qc = useQueryClient();
  const { can } = useAccess();
  const query = useQuery(suppliersQuery);
  useEffect(() => { if (query.error) toast.error(errMsg(query.error)); }, [query.error]);
  const all = query.data?.suppliers ?? null;
  const [search, setSearch] = useState('');
  const [show, setShow] = useState<'all' | 'owed'>('all');
  const [adding, setAdding] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [paying, setPaying] = useState<Paying | null>(null);
  const load = () => qc.invalidateQueries();
  const s = search.trim().toLowerCase();
  const rows = (all ?? []).filter((x) => (show === 'all' || x.owed > 0) && (!s || `${x.supplierName} ${x.phone}`.toLowerCase().includes(s)));
  const owed = (all ?? []).reduce((a, x) => a + Math.max(0, x.owed), 0);
  const unpaid = (all ?? []).reduce((a, x) => a + x.unpaid, 0);
  const top = (all ?? []).reduce<SupplierRow | null>((a, x) => (x.owed > (a?.owed ?? 0) ? x : a), null);

  const cols: Col<SupplierRow>[] = [
    { key: 'supplierName', label: 'Supplier', show: (x) => <b>{x.supplierName}</b> },
    { key: 'owed', label: 'Owed', num: true, show: (x) => <b className={x.owed > 0 ? 'text-destructive' : 'text-primary'}>{kes(x.owed)}</b> },
    ...(can('suppliers', 'edit') ? [{
      key: 'id' as const, label: '', show: (x: SupplierRow) => <Button size="sm" variant="outline" className="h-8" disabled={x.owed <= 0} aria-label={`Pay ${x.supplierName}`} onClick={(e) => { e.stopPropagation(); setPaying({ supplier: x }); }}><HandCoins className="mr-1.5 h-4 w-4" />Pay</Button>,
    }] : []),
    { key: 'unpaid', label: 'Unpaid bills', num: true, show: (x) => x.unpaid },
    { key: 'billed', label: 'Billed', num: true, show: (x) => kes(x.billed) },
    { key: 'paid', label: 'Paid', num: true, show: (x) => kes(x.paid) },
    { key: 'lastBill', label: 'Last bill', show: (x) => fmtDate(x.lastBill) },
    { key: 'phone', label: 'Phone', show: (x) => x.phone || '—' },
  ];

  return (
    <div>
      <PageHeader subtitle="Each purchase adds its own bill here until it is paid"
        actions={<>
          <ImportExport entity="Suppliers" headers={['Supplier', 'Phone', 'Owed', 'Unpaid Bills', 'Billed', 'Paid', 'Last Bill', 'Notes']}
            getRows={() => rows.map((x) => [x.supplierName, x.phone, x.owed, x.unpaid, x.billed, x.paid, x.lastBill, x.notes])} />
          {can('suppliers', 'create') && <ActionButton icon={Plus} label="Add Supplier" short="Add" onClick={() => setAdding(true)} />}
        </>} />

      <CompFreeze>
      <div className="tiles mb-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
        {all ? (<>
          <StatCard icon={MoneyIcon} tone="primary" label="Owed to suppliers" value={kes(owed)} hint={`${all.length} supplier${all.length === 1 ? '' : 's'}`} />
          <StatCard icon={ExpensesIcon} label="Unpaid bills" value={String(unpaid)} />
          <StatCard icon={SuppliersIcon} label="Owed the most" value={top ? kes(top.owed) : '—'} hint={top?.supplierName} onClick={top ? () => setOpenId(top.id) : undefined} />
        </>) : [0, 1, 2].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
      </div>
      </CompFreeze>

      <CompFreeze>
      <div className="mb-3 flex gap-2">
        <PhoneFreeze kind="search"><div className="relative flex-1"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input className="h-10 pl-9" placeholder="Search name or phone" value={search} onChange={(e) => setSearch(e.target.value)} /></div></PhoneFreeze>
        <Button className="h-10" variant={show === 'all' ? 'default' : 'outline'} onClick={() => setShow('all')}>All</Button>
        <Button className="h-10" variant={show === 'owed' ? 'default' : 'outline'} onClick={() => setShow('owed')}>Owed</Button>
      </div>
      </CompFreeze>

      {!all ? <Skeleton className="h-40 rounded-2xl" /> : !rows.length ? (
        <div className="rounded-2xl border bg-card"><EmptyState icon={<SuppliersIcon className="h-8 w-8" />} title={all.length ? 'Nothing to show' : 'No suppliers yet'} text={all.length ? 'Change the search, or tap All.' : 'Name a supplier on a purchase order and they appear here with their bill. You can also add one yourself.'} /></div>
      ) : <SortTable rows={rows} cols={cols} start={{ key: 'owed', dir: -1 }} onRow={(x) => setOpenId(x.id)} />}

      <SupplierDialog open={adding} onClose={() => setAdding(false)} onSaved={load} />
      <SupplierSheet supplier={all?.find((x) => x.id === openId) ?? null} onClose={() => setOpenId(null)} onChanged={load} onPay={setPaying} />
      <PaySupplierDialog paying={paying} onClose={() => setPaying(null)} onSaved={load} />
    </div>
  );
}
