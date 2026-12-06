import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@project/components/ui/input';
import { Button } from '@project/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { listEntryTypes, createEntryType } from '../functions/entryTypes.functions';

type T = { id: string; name: string };

/** Picks an expense or income type, with inline creation of new types. */
export default function TypePicker({ kind, value, onChange }: { kind: 'expense' | 'income'; value: string; onChange: (id: string, name: string) => void }) {
  const [types, setTypes] = useState<T[]>([]);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    listEntryTypes().then(r => setTypes(kind === 'expense' ? r.expense : r.income)).catch(() => {});
  }, [kind]);

  const add = async () => {
    if (!name.trim()) return;
    setBusy(true);
    try {
      const t = await createEntryType({ data: { name: name.trim(), kind } });
      setTypes(prev => (prev.some(p => p.id === t.id) ? prev : [...prev, t].sort((a, b) => a.name.localeCompare(b.name))));
      onChange(t.id, t.name);
      setAdding(false); setName('');
    } catch (e: any) { toast.error(e.message || 'Could not create type'); } finally { setBusy(false); }
  };

  if (adding) {
    return (
      <div className="flex gap-2">
        <Input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="New type name" onKeyDown={e => e.key === 'Enter' && add()} />
        <Button size="sm" onClick={add} disabled={busy || !name.trim()}>Add</Button>
        <Button size="sm" variant="ghost" onClick={() => setAdding(false)}>Cancel</Button>
      </div>
    );
  }
  return (
    <div className="flex gap-2">
      <Select value={value || undefined} onValueChange={id => onChange(id, types.find(t => t.id === id)?.name || '')}>
        <SelectTrigger><SelectValue placeholder="Select a type (optional)" /></SelectTrigger>
        <SelectContent>{types.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
      </Select>
      <Button type="button" size="icon" variant="outline" title="New type" onClick={() => setAdding(true)}><Plus className="w-4 h-4" /></Button>
    </div>
  );
}
