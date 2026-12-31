import { useState } from 'react';
import { format, subDays, startOfMonth } from 'date-fns';
import { FileDown, Loader2, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@project/components/ui/button';
import { DatePicker } from '@project/components/ui/date-picker';
import { PageHeader } from '../components/Common';
import { ReportsIcon } from '../components/AppIcons';
import { downloadFruitReport } from '../functions/downloadFruitReport.functions';
import { useAccess } from '../lib/access';
import { errMsg } from '../lib/format';

const INCLUDED = ['Products sold per day', 'Sales by payment method', 'Deliveries, rider charges & commissions', 'Debt payments received', 'Stock received (bills)', 'Spoilage'];

export default function Reports() {
  const today = new Date();
  const [from, setFrom] = useState<Date>(today);
  const [to, setTo] = useState<Date>(today);
  const { can } = useAccess();
  const presets: [string, Date, Date][] = [
    ['Today', today, today], ['Yesterday', subDays(today, 1), subDays(today, 1)],
    ['7 days', subDays(today, 6), today], ['30 days', subDays(today, 29), today], ['This month', startOfMonth(today), today],
  ];
  const days = Math.round((new Date(format(to, 'yyyy-MM-dd')).getTime() - new Date(format(from, 'yyyy-MM-dd')).getTime()) / 86400000) + 1;
  const run = useMutation({
    mutationFn: () => downloadFruitReport({ data: { from: format(from, 'yyyy-MM-dd'), to: format(to, 'yyyy-MM-dd') } }),
    onSuccess: r => { window.open(r.url, '_blank'); toast.success('Report ready'); },
    onError: e => toast.error(errMsg(e)),
  });
  return (
    <div className="max-w-3xl">
      <PageHeader icon={ReportsIcon} title="Reports" subtitle="Download a day-by-day PDF. Several days come as one compiled PDF." />
      <div className="space-y-4 rounded-xl border bg-card p-5 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {presets.map(([l, a, b]) => (
            <Button key={l} size="sm" variant={format(a, 'yyyy-MM-dd') === format(from, 'yyyy-MM-dd') && format(b, 'yyyy-MM-dd') === format(to, 'yyyy-MM-dd') ? 'default' : 'outline'}
              onClick={() => { setFrom(a); setTo(b); }}>{l}</Button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-semibold">From<DatePicker value={from} onChange={d => d && setFrom(d)} /></label>
          <label className="text-sm font-semibold">To<DatePicker value={to} onChange={d => d && setTo(d)} /></label>
        </div>
        <ul className="grid gap-1.5 text-sm sm:grid-cols-2">
          {INCLUDED.map(i => <li key={i} className="flex items-center gap-2"><FileText className="h-3.5 w-3.5 text-primary" />{i}</li>)}
        </ul>
        <div className="flex items-center gap-3">
          <Button onClick={() => run.mutate()} disabled={!can('reports', 'export') || run.isPending || days < 1 || days > 92} className="gap-2">
            {run.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />} Download PDF
          </Button>
          <span className="text-xs text-muted-foreground">{days < 1 ? 'End date is before start date' : `${days} day${days === 1 ? '' : 's'}${days > 92 ? ' · max 92' : ''}`}</span>
        </div>
        {!can('reports', 'export') && <p className="text-xs text-muted-foreground">Your role can view reports but not download them.</p>}
      </div>
    </div>
  );
}
