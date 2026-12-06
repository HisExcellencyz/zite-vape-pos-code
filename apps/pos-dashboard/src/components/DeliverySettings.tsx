import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { saveFruitSettings } from '../functions/fruitSettings.functions';
import { fruitSettingsQuery } from './DeliveryBox';
import type { Rider } from '../lib/fruitConfig';
import { errMsg } from '../lib/format';

const newId = () => `r_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

function RiderList({ title, riders, onChange, disabled }: { title: string; riders: Rider[]; onChange: (r: Rider[]) => void; disabled: boolean }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">{title}</p>
      {riders.map((r, i) => (
        <div key={r.id} className="flex gap-2">
          <Input value={r.name} disabled={disabled} placeholder="Name" onChange={e => onChange(riders.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
          <Input value={r.phone || ''} disabled={disabled} placeholder="Phone" onChange={e => onChange(riders.map((x, j) => (j === i ? { ...x, phone: e.target.value } : x)))} />
          <Button size="icon" variant="ghost" disabled={disabled} onClick={() => onChange(riders.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>
        </div>
      ))}
      <Button size="sm" variant="outline" disabled={disabled} onClick={() => onChange([...riders, { id: newId(), name: '' }])}><Plus className="mr-1 h-3 w-3" />Add rider</Button>
    </div>
  );
}

export default function DeliverySettings({ canEdit }: { canEdit: boolean }) {
  const qc = useQueryClient();
  const { data } = useQuery(fruitSettingsQuery);
  const [form, setForm] = useState<NonNullable<typeof data> | null>(null);
  useEffect(() => { if (data) setForm(data); }, [data]);
  const save = useMutation({
    mutationFn: () => saveFruitSettings({ data: { ...form!, riders: { threePl: form!.riders.threePl.filter(r => r.name.trim()), own: form!.riders.own.filter(r => r.name.trim()) } } }),
    onSuccess: () => { toast.success('Settings saved'); return qc.invalidateQueries({ queryKey: ['settings'] }); },
    onError: e => toast.error(errMsg(e)),
  });
  if (!form) return <p className="text-sm text-muted-foreground">Loading…</p>;
  const num = (k: 'deliveryFee' | 'riderCharge3pl' | 'riderChargeOwn' | 'commissionPct', label: string) => (
    <label className="text-sm font-semibold">{label}
      <Input type="number" min={0} disabled={!canEdit} value={form[k]} onChange={e => setForm({ ...form, [k]: Math.max(0, Number(e.target.value) || 0) })} />
    </label>
  );
  return (
    <div className="space-y-5 rounded-xl border bg-card p-5 shadow-sm">
      <div className="grid gap-3 sm:grid-cols-4">
        {num('deliveryFee', 'Default delivery fee (KES)')}
        {num('riderCharge3pl', '3PL rider charge (KES)')}
        {num('riderChargeOwn', 'Own rider charge (KES)')}
        {num('commissionPct', 'Commission (% of sale)')}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <RiderList title="3PL riders" riders={form.riders.threePl} disabled={!canEdit} onChange={r => setForm({ ...form, riders: { ...form.riders, threePl: r } })} />
        <RiderList title="Own riders" riders={form.riders.own} disabled={!canEdit} onChange={r => setForm({ ...form, riders: { ...form.riders, own: r } })} />
      </div>
      {canEdit && <Button onClick={() => save.mutate()} disabled={save.isPending}>{save.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save settings</Button>}
    </div>
  );
}
