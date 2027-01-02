import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle } from 'lucide-react';
import { getDashboard, type GetDashboardOutputType } from '../functions/getDashboard.functions';
import { Button } from '@project/components/ui/button';
import { DatePicker } from '@project/components/ui/date-picker';
import { Skeleton } from '@project/components/ui/skeleton';
import { cn } from '@project/components/lib/utils';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { dashboardQuery } from '../lib/queries';
import { PageHeader, StatCard, EmptyState, CompFreeze, PhoneFreeze } from '../components/Common';
import { compact, kes, qty, errMsg, AGING_LABEL } from '../lib/format';
import { InventoryIcon, LowStockIcon, ProfitIcon, PurchasesIcon, RevenueIcon, SpoilageIcon, SuppliersIcon, ValueIcon } from '../components/AppIcons';

type Preset = 'today' | '7' | '30' | 'custom';

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);

export default function Dashboard() {
  const nav = useNavigate();
  const [preset, setPreset] = useState<Preset>('today');
  const [cFrom, setCFrom] = useState<Date | undefined>(addDays(startOfDay(new Date()), -6));
  const [cTo, setCTo] = useState<Date | undefined>(startOfDay(new Date()));

  const range = useMemo(() => {
    const today = startOfDay(new Date());
    if (preset === 'custom' && cFrom && cTo) return { from: startOfDay(cFrom), to: addDays(startOfDay(cTo), 1) };
    const days = preset === '7' ? 7 : preset === '30' ? 30 : 1;
    return { from: addDays(today, -(days - 1)), to: addDays(today, 1) };
  }, [preset, cFrom, cTo]);

  const query = useQuery(dashboardQuery(range.from.toISOString(), range.to.toISOString()));
  const data: GetDashboardOutputType | null = query.data ?? null;
  useEffect(() => { if (query.error) toast.error(errMsg(query.error)); }, [query.error]);

  const net = data ? data.revenue - data.cogs - data.spoilage - data.courier : 0;

  return (
    <div>
      <PageHeader subtitle="Live profit & loss, stock alerts and customer debt" />
      <CompFreeze>
      <PhoneFreeze kind="dates">
      <div className="mb-4 flex gap-1.5 sm:gap-2">
        {(['today', '7', '30', 'custom'] as Preset[]).map((p) => (
          <Button key={p} size="sm" className="flex-1 sm:flex-none" variant={preset === p ? 'default' : 'outline'} onClick={() => setPreset(p)}>
            {p === 'today' ? 'Today' : p === 'custom' ? 'Custom' : `${p} days`}
          </Button>
        ))}
      </div>
      {preset === 'custom' && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <div className="min-w-0 flex-1 sm:w-48 sm:flex-none"><DatePicker value={cFrom} onChange={setCFrom} /></div>
          <span className="text-sm text-muted-foreground">to</span>
          <div className="min-w-0 flex-1 sm:w-48 sm:flex-none"><DatePicker value={cTo} onChange={setCTo} /></div>
        </div>
      )}
      </PhoneFreeze>

      <div className="tiles grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {data ? (<>
          <StatCard icon={ProfitIcon} label="Net Profit" value={kes(net)} tone={net >= 0 ? 'primary' : 'danger'}
            hint={data.revenue ? `${((net / data.revenue) * 100).toFixed(1)}% margin` : 'After produce, courier and waste'} />
          <StatCard icon={RevenueIcon} label="Gross Revenue" value={kes(data.revenue)} tone="accent" hint={`${data.saleCount} sales`} />
          <StatCard icon={PurchasesIcon} label="Procurement Cost" value={kes(data.cogs)} hint="Cost of produce sold" />
          <StatCard icon={SuppliersIcon} label="Courier Fees" value={kes(data.courier)} hint="Bringing purchases in" />
          <StatCard icon={SpoilageIcon} label="Spoilage Loss" value={kes(data.spoilage)} tone={data.spoilage > 0 ? 'danger' : 'default'} hint="Waste valued at cost" />
          <StatCard icon={ValueIcon} label="Stock Value" value={kes(data.stockValue)} hint={`${data.batchCount} batches now`} onClick={() => nav({ to: '/stock-take' })} />
        </>) : [0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
      </div>
      </CompFreeze>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold"><InventoryIcon className="h-5 w-5 text-primary" />Sales by Unit Type</h2>
          {!data ? <Skeleton className="h-60" /> : data.byUnit.length === 0 ? (
            <EmptyState icon={<InventoryIcon className="h-8 w-8" />} title="No sales yet" text="Sales in this period will appear here by unit." />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={data.byUnit}>
                <XAxis dataKey="unitName" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis width={44} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={compact} />
                <Tooltip formatter={(v: number) => kes(v)} cursor={{ fill: 'hsl(var(--secondary))' }} contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 12 }} />
                <Bar dataKey="revenue" name="Revenue" radius={[8, 8, 0, 0]} maxBarSize={64}>
                  {data.byUnit.map((_, i) => <Cell key={i} fill={i === 0 ? 'hsl(var(--chart-2))' : 'hsl(var(--chart-1))'} />)}
                  <LabelList dataKey="revenue" position="top" formatter={compact} style={{ fontSize: 11, fontWeight: 700, fill: 'hsl(var(--foreground))' }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </section>

        <section className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold"><LowStockIcon className="h-5 w-5 text-primary" />Low-Stock Alerts{!!data?.lowStock.length && <span className="rounded-full bg-accent px-2 text-sm text-accent-foreground">{data.lowStock.length}</span>}</h2>
          {!data ? <Skeleton className="h-60" /> : data.lowStock.length === 0 ? (
            <EmptyState icon={<InventoryIcon className="h-8 w-8" />} title="All stocked up" text="Nothing is below its reorder threshold." />
          ) : (
            <div className="max-h-60 divide-y overflow-auto">
              {data.lowStock.map((p) => (
                <button key={p.id} onClick={() => nav({ to: '/inventory', search: { product: p.id } })}
                  className="flex w-full items-center justify-between py-2.5 text-left text-sm hover:text-primary">
                  <span className="flex items-center gap-2 font-semibold"><AlertTriangle className="h-4 w-4 text-warn" />{p.productName}</span>
                  <span className="text-muted-foreground">{qty(p.stock, p.baseUnit)} left · reorder at {qty(p.threshold)}</span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-xl border bg-card p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Customer Debt Aging</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {!data ? [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />) : data.aging.map((b) => (
            <button key={b.bucket} onClick={() => nav({ to: '/customers', search: { aging: b.bucket } })}
              className={cn('rounded-lg p-4 text-left transition hover:shadow-md',
                b.bucket === '30+' && b.amount > 0 ? 'bg-destructive text-destructive-foreground' : 'bg-secondary text-secondary-foreground')}>
              <p className="text-xs font-bold">{AGING_LABEL[b.bucket]}</p>
              <p className="mt-1 font-display text-xl font-semibold">{kes(b.amount)}</p>
              <p className="text-xs opacity-80">{b.count} customer{b.count === 1 ? '' : 's'}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
