import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bike } from 'lucide-react';
import { Input } from '@project/components/ui/input';
import { Switch } from '@project/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { getFruitSettings } from '../functions/fruitSettings.functions';
import { kes } from '../lib/format';

export type Delivery = { riderType: '3PL' | 'Own'; riderName: string; deliveryFee: number; riderCharge: number; commission: number };
export const fruitSettingsQuery = { queryKey: ['settings', 'fruit'], queryFn: () => getFruitSettings() };

/** Delivery section of the POS cart: rider, delivery fee, rider charge and commission, prefilled from Settings. */
export default function DeliveryBox({ total, onChange, resetKey }: { total: number; onChange: (d: Delivery | null) => void; resetKey: number }) {
  const settings = useQuery(fruitSettingsQuery).data;
  const [on, setOn] = useState(false);
  const [rider, setRider] = useState(''); // "type|id"
  const [fee, setFee] = useState<string | null>(null);
  const [charge, setCharge] = useState<string | null>(null);
  const [comm, setComm] = useState<string | null>(null);

  useEffect(() => { setOn(false); setRider(''); setFee(null); setCharge(null); setComm(null); }, [resetKey]);

  const [type, id] = rider.split('|') as ['3PL' | 'Own' | '', string];
  const list = type === 'Own' ? settings?.riders.own : settings?.riders.threePl;
  const riderName = list?.find(r => r.id === id)?.name || '';
  const defFee = settings?.deliveryFee ?? 0;
  const defCharge = type === 'Own' ? settings?.riderChargeOwn ?? 0 : settings?.riderCharge3pl ?? 0;
  const defComm = Math.round(total * (settings?.commissionPct ?? 0)) / 100;
  const value = (s: string | null, d: number) => (s === null ? d : Math.max(0, Number(s) || 0));

  useEffect(() => {
    if (!on || !type || !riderName) return onChange(null);
    onChange({ riderType: type, riderName, deliveryFee: value(fee, defFee), riderCharge: value(charge, defCharge), commission: value(comm, defComm) });
  }, [on, type, riderName, fee, charge, comm, defFee, defCharge, defComm]); // eslint-disable-line react-hooks/exhaustive-deps

  const none = !settings || settings.riders.own.length + settings.riders.threePl.length === 0;
  return (
    <div className="space-y-2 rounded-lg border p-3">
      <label className="flex items-center justify-between text-sm font-semibold">
        <span className="flex items-center gap-2"><Bike className="h-4 w-4" />Delivery</span>
        <Switch checked={on} onCheckedChange={setOn} />
      </label>
      {on && (none ? <p className="text-xs text-muted-foreground">Add riders in Settings first.</p> : (
        <div className="space-y-2">
          <Select value={rider || undefined} onValueChange={v => { setRider(v); setCharge(null); }}>
            <SelectTrigger><SelectValue placeholder="Choose rider" /></SelectTrigger>
            <SelectContent>
              {settings!.riders.threePl.map(r => <SelectItem key={r.id} value={`3PL|${r.id}`}>{r.name} · 3PL</SelectItem>)}
              {settings!.riders.own.map(r => <SelectItem key={r.id} value={`Own|${r.id}`}>{r.name} · Own</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="grid grid-cols-3 gap-1.5 text-[11px] text-muted-foreground">
            <label>Delivery fee<Input className="h-8" inputMode="decimal" value={fee ?? String(defFee)} onChange={e => setFee(e.target.value)} /></label>
            <label>Rider charge<Input className="h-8" inputMode="decimal" value={charge ?? String(defCharge)} onChange={e => setCharge(e.target.value)} /></label>
            <label>Commission<Input className="h-8" inputMode="decimal" value={comm ?? String(defComm)} onChange={e => setComm(e.target.value)} /></label>
          </div>
          <p className="text-xs text-muted-foreground">Customer pays {kes(total + value(fee, defFee))} incl. delivery.</p>
        </div>
      ))}
    </div>
  );
}
