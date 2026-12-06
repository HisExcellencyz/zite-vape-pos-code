import { useState } from 'react';
import { format, startOfDay } from 'date-fns';
import { FileDown, Loader2, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@project/components/ui/button';
import DateRangeFilter, { Range } from '../components/DateRangeFilter';
import { useBranch } from '../hooks/useBranch';
import { usePermissions } from '../hooks/usePermissions';
import { downloadDailyReport } from '../functions/downloadDailyReport.functions';

const INCLUDED = ['Products sold per day', 'Sales, discounts & payment methods', 'Commissions & rider charges', 'Other income & delivery fees', 'Expenses by type', 'Purchases', 'Petty cash & bills paid'];

export default function ReportsPage() {
  const today = startOfDay(new Date());
  const [range, setRange] = useState<Range>({ start: today, end: today });
  const { currentBranch } = useBranch();
  const { can } = usePermissions();
  const canExport = can('dailyReports', 'export');

  const run = useMutation({
    mutationFn: () => {
      const start = range.start || range.end || today;
      const end = range.end || range.start || today;
      return downloadDailyReport({ data: { from: format(start, 'yyyy-MM-dd'), to: format(end, 'yyyy-MM-dd'), branchId: currentBranch?.id } });
    },
    onSuccess: r => { window.open(r.url, '_blank'); toast.success('Report ready'); },
    onError: (e: Error) => toast.error(e.message),
  });
  const days = range.start && range.end ? Math.round((startOfDay(range.end).getTime() - startOfDay(range.start).getTime()) / 86400000) + 1 : 1;

  return (
    <div className="p-4 md:p-6 space-y-4 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Reports</h1>
        <p className="text-sm text-muted-foreground">Download a day-by-day PDF for {currentBranch?.branchName || 'all outlets'}. Several days come as one compiled PDF.</p>
      </div>
      <div className="rounded-xl border border-border bg-card p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <DateRangeFilter value={range} onChange={setRange} />
          <span className="text-xs text-muted-foreground">{days} day{days === 1 ? '' : 's'}{days > 92 ? ' · max 92 days' : ''}</span>
        </div>
        <ul className="grid sm:grid-cols-2 gap-1.5 text-sm text-foreground">
          {INCLUDED.map(i => <li key={i} className="flex items-center gap-2"><FileText className="w-3.5 h-3.5 text-primary" />{i}</li>)}
        </ul>
        <Button onClick={() => run.mutate()} disabled={!canExport || run.isPending || days > 92} className="gap-2">
          {run.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />} Download PDF
        </Button>
        {!canExport && <p className="text-xs text-muted-foreground">Your role can view reports but not download them.</p>}
      </div>
    </div>
  );
}
