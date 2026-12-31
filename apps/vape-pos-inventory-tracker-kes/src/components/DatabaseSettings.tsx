import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { cn } from '@project/components/lib/utils';
import { getDbUsage, setDbLimit } from '../functions/databaseUsage.functions';
import { ArchiveIcon } from './BarIcons';

const errMsg = (e: unknown) => (e as Error)?.message || 'Something went wrong';

const usageQuery = { queryKey: ['settings', 'database'], queryFn: () => getDbUsage() };

/** How full the database is, and the plan limit that decides when Archive may remove old records. */
export default function DatabaseSettings({ canEdit }: { canEdit: boolean }) {
  const qc = useQueryClient();
  const { data } = useQuery(usageQuery);
  const [limit, setLimit] = useState('');
  useEffect(() => { if (data) setLimit(String(data.limit)); }, [data]);
  const save = useMutation({
    mutationFn: () => setDbLimit({ data: { recordLimit: Math.round(Number(limit)) } }),
    onSuccess: () => { toast.success('Record limit saved'); return qc.invalidateQueries({ queryKey: ['settings'] }); },
    onError: (e) => toast.error(errMsg(e)),
  });
  if (!data) return <p className="text-sm text-muted-foreground">Loading…</p>;
  return (
    <div className="space-y-4 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
      <div className="flex items-center gap-3"><ArchiveIcon className="h-7 w-7 shrink-0 text-primary" />
        <div><p className="font-display text-2xl font-semibold">{data.percent}% full</p><p className="text-sm text-muted-foreground">{data.used.toLocaleString('en-KE')} of {data.limit.toLocaleString('en-KE')} records, shared with Sayari Matunda POS</p></div></div>
      <div className="h-3 overflow-hidden rounded-full bg-muted"><div className={cn('h-full rounded-full', data.almostFull ? 'bg-destructive' : 'bg-primary')} style={{ width: `${Math.min(100, data.percent)}%` }} /></div>
      <p className="text-sm">Archive Now always copies everything to Google Sheets. {data.almostFull ? <b className="text-destructive">The database is almost full, so the next archive will also remove records older than 3 months.</b> : 'It removes records older than 3 months only once the database is 90% full.'}</p>
      <label className="block text-sm font-semibold">Records your Zite plan allows
        <span className="mt-1 flex gap-2"><Input type="number" min={1000} step={1000} className="max-w-[12rem]" disabled={!canEdit} value={limit} onChange={(e) => setLimit(e.target.value)} />
          {canEdit && <Button disabled={save.isPending || !(Number(limit) >= 1000)} onClick={() => save.mutate()}>{save.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save</Button>}</span>
      </label>
      <p className="text-xs text-muted-foreground">Free 5,000 · Pro 100,000 · Business 250,000. Change it when your plan changes.</p>
    </div>
  );
}
