import { useState, useEffect, ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getDashboard, type GetDashboardOutputType } from '../functions/getDashboard.functions';
import { Card, CardContent, CardHeader, CardTitle } from '@project/components/ui/card';
import { Skeleton } from '@project/components/ui/skeleton';
import {
  DollarSign, ShoppingCart, TrendingDown, TrendingUp, Package, Users, MapPin, Store,
  LineChart as LineIcon, PieChart as PieIcon, BarChart3, Building2, Table2, Bike,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import DateRangeFilter from '../components/DateRangeFilter';
import { cn } from '@project/components/lib/utils';
import { useBranch } from '../hooks/useBranch';

const fmt = (n: number) => 'KES ' + n.toLocaleString('en-KE', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-2))', 'hsl(var(--chart-5))', '#8b5cf6', '#f0b429', '#1cb5f2'];
const AXIS = { fontSize: 10, fill: 'hsl(var(--muted-foreground))' };
const GRID = 'hsl(var(--border))';
const TIP = { background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))' };

// Every tile has a FIXED total size: a fixed-height header (single-line title) plus a fixed-height body (in pixels),
// whatever it shows (graph or table, few rows or many, short or long title).
// Each pair of tiles sits in its own row (see TileRow) whose height is set once, so both tiles of a pair are
// always exactly the same width and height:
//   Revenue Trend = Expenses by Category, Top Products = Top Customers, Delivery Distances = Rider Metrics.
const ROW0_H = 250; // Revenue Trend / Expenses by Category
const ROW1_H = 300; // Top Selling Products / Top Customers
const ROW2_H = 240; // Delivery Distances / Rider Metrics
const HEADER_H = 56; // header of every tile
const PAD_B = 24; // bottom padding of every tile
const BORDER = 2; // the card's 1px top + bottom border
const rowHeight = (body: number) => HEADER_H + body + PAD_B + BORDER;

type View = 'chart' | 'table';
const KPI_BG: Record<string, string> = { sky: 'bg-accent/15', emerald: 'bg-accent/15', red: 'bg-destructive/15', pink: 'bg-primary/15', amber: 'bg-secondary/15' };
const KPI_BORDER: Record<string, string> = { sky: 'border-l-sky-500', emerald: 'border-l-emerald-500', red: 'border-l-red-500', pink: 'border-l-pink-500', amber: 'border-l-amber-500' };

/** One row holding two tiles. The row's height is fixed, and both columns are exactly equal width. */
function TileRow({ body, children }: { body: number; children: ReactNode }) {
  return (
    <div
      className="grid gap-6 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-stretch"
    >
      {/* On a phone the two tiles stack; each still keeps the same fixed height. */}
      {Array.isArray(children)
        ? children.map((c, i) => <div key={i} className="min-w-0 w-full" style={{ height: rowHeight(body) }}>{c}</div>)
        : <div className="min-w-0 w-full" style={{ height: rowHeight(body) }}>{children}</div>}
    </div>
  );
}

function Tile({ title, icon: Icon, children, height, view, onView }: {
  title: string; icon: React.ElementType; children: ReactNode; height: number;
  view: View; onView: (v: View) => void;
}) {
  return (
    // h-full / w-full fill the fixed-size cell given by TileRow; min-w-0 + overflow-hidden mean a wide table inside
    // one tile can never stretch that tile (or push its neighbour) wider.
    <Card className="bg-card border-border flex flex-col min-w-0 w-full h-full overflow-hidden box-border">
      <CardHeader className="flex-row items-center justify-between space-y-0 p-0 px-6 shrink-0 gap-2" style={{ height: HEADER_H }}>
        <CardTitle className="text-sm font-medium flex items-center gap-2 min-w-0" title={title}>
          <Icon className="w-4 h-4 text-primary shrink-0" />
          <span className="truncate">{title}</span>
        </CardTitle>
        <div className="flex rounded-md border border-border p-0.5 shrink-0">
          {(['chart', 'table'] as View[]).map(v => (
            <button key={v} onClick={() => onView(v)} title={v === 'chart' ? 'Graph view' : 'Table view'}
              className={cn('p-1 rounded', view === v ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:text-foreground')}>
              {v === 'chart' ? <BarChart3 className="w-3.5 h-3.5" /> : <Table2 className="w-3.5 h-3.5" />}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="p-0 px-6 min-h-0 min-w-0" style={{ paddingBottom: PAD_B }}>
        {/* Fixed-height body: graph and table both fill it exactly, the table scrolls inside it */}
        <div className="min-h-0 min-w-0 overflow-hidden" style={{ height }}>{children}</div>
      </CardContent>
    </Card>
  );
}

function MiniTable({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  const [q, setQ] = useState('');
  const [field, setField] = useState(-1);
  const [sort, setSort] = useState<{ col: number; dir: 1 | -1 } | null>(null);
  const num = (v: string | number) => typeof v === 'number' ? v : Number(String(v).replace(/[^0-9.-]/g, ''));
  const shown = rows
    .filter(r => !q || (field < 0 ? r : [r[field]]).some(c => String(c).toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => {
      if (!sort) return 0;
      const x = a[sort.col], y = b[sort.col];
      const nx = num(x), ny = num(y);
      const cmp = !isNaN(nx) && !isNaN(ny) && String(x).match(/\d/) ? nx - ny : String(x).localeCompare(String(y));
      return cmp * sort.dir;
    });
  const click = (i: number) => setSort(s => s?.col === i ? (s.dir === 1 ? { col: i, dir: -1 } : null) : { col: i, dir: 1 });
  return (
    <div className="flex flex-col h-full min-w-0 gap-2">
      <div className="flex gap-2 shrink-0 min-w-0">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Filter..." className="flex-1 min-w-0 h-7 rounded-md border border-border bg-background px-2 text-xs" />
        <select value={field} onChange={e => setField(Number(e.target.value))} className="h-7 max-w-[40%] rounded-md border border-border bg-background px-1 text-xs">
          <option value={-1}>All fields</option>
          {head.map((h, i) => <option key={h} value={i}>{h}</option>)}
        </select>
      </div>
      <div className="flex-1 min-h-0 min-w-0 overflow-auto">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-card">
            <tr className="border-b border-border text-muted-foreground">
              {head.map((h, i) => (
                <th key={h} onClick={() => click(i)} className={cn('p-2 font-medium cursor-pointer select-none hover:text-foreground whitespace-nowrap', i === 0 ? 'text-left' : 'text-right')}>
                  {h}{sort?.col === i ? (sort.dir === 1 ? ' ▲' : ' ▼') : ''}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r, i) => (
              <tr key={i} className="border-b border-border last:border-0">
                {r.map((c, j) => <td key={j} className={cn('p-2', j === 0 ? 'text-left text-foreground' : 'text-right text-muted-foreground')}>{c}</td>)}
              </tr>
            ))}
            {shown.length === 0 && <tr><td colSpan={head.length} className="p-3 text-center text-muted-foreground">No matches</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const Empty = ({ text }: { text: string }) => (
  <div className="h-full flex items-center justify-center">
    <p className="text-sm text-muted-foreground text-center">{text}</p>
  </div>
);

function useViews() {
  const [views, setViews] = useState<Record<string, View>>(() => {
    try { return JSON.parse(localStorage.getItem('dashViews') || '{}'); } catch { return {}; }
  });
  const get = (k: string, d: View = 'chart') => views[k] || d;
  const set = (k: string) => (v: View) => {
    const next = { ...views, [k]: v };
    setViews(next);
    try { localStorage.setItem('dashViews', JSON.stringify(next)); } catch {}
  };
  return { get, set };
}

export default function DashboardPage({ scope = 'outlet' }: { scope?: 'outlet' | 'business' }) {
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  const { currentBranch } = useBranch();
  const views = useViews();
  const branchId = scope === 'business' ? undefined : currentBranch?.id;

  // Inclusive whole-day range in East African Time (UTC+3)
  const day = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const args = {
    startDate: startDate ? new Date(`${day(startDate)}T00:00:00.000+03:00`).toISOString() : undefined,
    endDate: endDate ? new Date(`${day(endDate)}T23:59:59.999+03:00`).toISOString() : undefined,
    branchId,
  };
  // Reloads automatically whenever the outlet or the chosen dates change; revisits show the cached figures at once.
  const query = useQuery({
    queryKey: ['dashboard', scope, args],
    queryFn: () => getDashboard({ data: args }),
    enabled: scope === 'business' || !!currentBranch,
  });
  const data: GetDashboardOutputType | null = query.data ?? null;
  const loading = query.isPending;
  const load = () => { void query.refetch(); };
  useEffect(() => { if (query.error) console.error(query.error); }, [query.error]);

  const kpis = data ? [
    { label: 'Total Sales', value: fmt(data.totalRevenue), icon: ShoppingCart, color: 'text-accent', tint: 'sky', change: `${data.totalSales} orders, before discounts` },
    { label: 'Profit / Loss', value: fmt(data.profitLoss), icon: data.profitLoss >= 0 ? TrendingUp : TrendingDown, color: data.profitLoss >= 0 ? 'text-accent' : 'text-destructive', tint: data.profitLoss >= 0 ? 'emerald' : 'red', change: data.profitLoss >= 0 ? 'Profit' : 'Loss' },
    { label: 'Total Expenses', value: fmt(data.totalExpenses), icon: DollarSign, color: 'text-primary', tint: 'pink', change: `Incl. ${fmt(data.totalPurchases)} purchases, ${fmt(data.totalDiscounts || 0)} discounts` },
    { label: 'Stock Value', value: fmt(data.stockValue), icon: Package, color: 'text-secondary', tint: 'amber', change: 'At cost price' },
  ] : [];

  const d = data?.deliveryStats;

  return (
    <div className="p-6 space-y-6">
      <div className="sticky top-0 z-20 -mx-6 -mt-6 px-6 pt-6 pb-4 bg-background border-b border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{scope === 'business' ? 'Business Overview' : 'Dashboard'}</h1>
          <p className="text-sm text-muted-foreground flex items-center gap-1.5">
            {scope === 'business'
              ? <><Building2 className="w-3.5 h-3.5" /> All outlets combined — business and customer totals</>
              : <><Store className="w-3.5 h-3.5" /> {currentBranch?.branchName || 'Outlet'} — this outlet only</>}
          </p>
        </div>
        <DateRangeFilter
          value={{ start: startDate, end: endDate }}
          onChange={r => { setStartDate(r.start); setEndDate(r.end); }}
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {loading || !data
          ? [...Array(4)].map((_, i) => <Card key={i} className="bg-card"><CardContent className="p-3"><Skeleton className="h-12 w-full" /></CardContent></Card>)
          : kpis.map(kpi => (
            <Card key={kpi.label} className={`bg-card border-border border-l-4 ${KPI_BORDER[kpi.tint]}`}>
              <CardContent className="p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest truncate">{kpi.label}</p>
                    <p className={`text-[15px] sm:text-lg font-extrabold leading-tight mt-0.5 break-words ${kpi.color}`}>{kpi.value}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">{kpi.change}</p>
                  </div>
                  <div className={`hidden sm:flex w-8 h-8 shrink-0 rounded-xl items-center justify-center ring-1 ring-current/20 ${kpi.color} ${KPI_BG[kpi.tint]}`}><kpi.icon className="w-4 h-4" /></div>
                </div>
              </CardContent>
            </Card>
          ))}
      </div>

      {data && d && (
        <div className="space-y-6">
          {/* Row 0: Revenue Trend = Expenses by Category */}
          <TileRow body={ROW0_H}>
            <Tile title="Revenue Trend" icon={LineIcon} height={ROW0_H} view={views.get('rev')} onView={views.set('rev')}>
              {data.revenueByDay.length === 0 ? <Empty text="No sales data yet" /> : views.get('rev') === 'chart' ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.revenueByDay}>
                    <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                    <XAxis dataKey="date" tick={AXIS} tickFormatter={x => x.slice(5)} />
                    <YAxis tick={AXIS} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
                    <Tooltip contentStyle={TIP} formatter={(v: number) => [fmt(v), 'Revenue']} />
                    <Line type="monotone" dataKey="revenue" stroke="hsl(var(--chart-1))" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              ) : <MiniTable head={['Date', 'Revenue']} rows={data.revenueByDay.map(r => [r.date, fmt(r.revenue)])} />}
            </Tile>

            <Tile title="Expenses by Category" icon={PieIcon} height={ROW0_H} view={views.get('exp')} onView={views.set('exp')}>
              {data.expensesByCategory.length === 0 ? <Empty text="No expense data yet" /> : views.get('exp') === 'chart' ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={data.expensesByCategory} dataKey="amount" nameKey="category" cx="50%" cy="50%" outerRadius={80} label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}>
                      {data.expensesByCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={TIP} formatter={(v: number) => [fmt(v), 'Amount']} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <MiniTable head={['Category', 'Amount']} rows={data.expensesByCategory.map(r => [r.category, fmt(r.amount)])} />}
            </Tile>
          </TileRow>

          {/* Row 1: Top Selling Products = Top Customers (same size, always) */}
          <TileRow body={ROW1_H}>
            <Tile title="Top Selling Products" icon={Package} height={ROW1_H} view={views.get('prod')} onView={views.set('prod')}>
              {data.topProducts.length === 0 ? <Empty text="No sales data yet" /> : views.get('prod') === 'chart' ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.topProducts} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                    <XAxis type="number" tick={AXIS} />
                    <YAxis type="category" dataKey="productName" width={100} tick={AXIS} />
                    <Tooltip contentStyle={TIP} />
                    <Bar dataKey="totalSold" name="Units sold" fill="hsl(var(--chart-3))" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <MiniTable head={['Product', 'Sold', 'Revenue']} rows={data.topProducts.map(p => [p.productName, p.totalSold, fmt(p.revenue)])} />}
            </Tile>

            <Tile title="Top Customers" icon={Users} height={ROW1_H} view={views.get('cust', 'table')} onView={views.set('cust')}>
              {data.topCustomers.length === 0 ? <Empty text="No customer data yet" /> : views.get('cust', 'table') === 'chart' ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.topCustomers.slice(0, 10)} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                    <XAxis type="number" tick={AXIS} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
                    <YAxis type="category" dataKey="customerName" width={100} tick={AXIS} />
                    <Tooltip contentStyle={TIP} formatter={(v: number) => [fmt(v), 'Spent']} />
                    <Bar dataKey="totalSpent" fill="hsl(var(--chart-1))" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <MiniTable head={['Customer', 'Phone', 'Orders', 'Spent']} rows={data.topCustomers.map(c => [c.customerName, c.phone, c.orderCount, fmt(c.totalSpent)])} />}
            </Tile>
          </TileRow>

          {/* Row 2: Delivery Distances = Rider Metrics (same size, always) */}
          <TileRow body={ROW2_H}>
            <Tile title="Delivery Distances" icon={MapPin} height={ROW2_H} view={views.get('del', 'table')} onView={views.set('del')}>
              {d.totalDeliveries === 0 ? <Empty text="No delivery data yet. Add distances in POS." /> : views.get('del', 'table') === 'chart' ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[{ n: 'Shortest', km: d.shortestKm }, { n: 'Average', km: d.avgDistanceKm }, { n: 'Longest', km: d.longestKm }]}>
                    <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                    <XAxis dataKey="n" tick={AXIS} />
                    <YAxis tick={AXIS} />
                    <Tooltip contentStyle={TIP} formatter={(v: number) => [`${v} km`, 'Distance']} />
                    <Bar dataKey="km" fill="hsl(var(--chart-4))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <MiniTable head={['Metric', 'Value']} rows={[['Total deliveries', d.totalDeliveries], ['Average distance (km)', d.avgDistanceKm], ['Longest (km)', d.longestKm], ['Shortest (km)', d.shortestKm]]} />}
            </Tile>

            <Tile title="Rider Metrics" icon={Bike} height={ROW2_H} view={views.get('rider', 'table')} onView={views.set('rider')}>
              {data.riderStats.length === 0 ? <Empty text="No rider data yet. Choose a rider at POS when checking out." /> : views.get('rider', 'table') === 'chart' ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.riderStats.slice(0, 10)} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                    <XAxis type="number" tick={AXIS} allowDecimals={false} />
                    <YAxis type="category" dataKey="name" width={100} tick={AXIS} />
                    <Tooltip contentStyle={TIP} />
                    <Bar dataKey="orders" name="Orders" fill="hsl(var(--chart-3))" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <MiniTable
                  head={['Rider', 'Type', 'Orders', 'Amount', 'Distance (km)', 'Rider Charge']}
                  rows={data.riderStats.map(r => [r.name, r.type, r.orders, fmt(r.amount), r.km, fmt(r.riderCharge)])}
                />
              )}
            </Tile>
          </TileRow>
        </div>
      )}
    </div>
  );
}
