import { useState } from 'react';
import { Check, Loader2, Pencil, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { updateBatchCost } from '../functions/purchases.functions';
import { errMsg, kes } from '../lib/format';

/** Shows a batch's cost per unit and lets it be corrected. Only this batch changes. */
export default function CostEditor({ batchId, cost, unit, unitSize = 1, canEdit, onSaved }: { batchId: string; cost: number; unit: string; unitSize?: number; canEdit: boolean; onSaved: () => void }) {
  const [text, setText] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    const n = Number(text);
    if (text?.trim() === '' || !(n >= 0)) return toast.error('Enter the cost in KES');
    setBusy(true);
    try { await updateBatchCost({ data: { batchId, costPerBaseUnit: n / unitSize } }); toast.success('Batch cost updated'); setText(null); onSaved(); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  if (text === null) return (
    <span className="inline-flex items-center gap-1">{kes(cost)}/{unit}
      {canEdit && <Button size="icon" variant="ghost" className="h-7 w-7" aria-label="Change cost" title="Change this batch's cost" onClick={() => setText(String(cost))}><Pencil className="h-3.5 w-3.5" /></Button>}
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1">
      <Input autoFocus className="h-8 w-24" inputMode="decimal" aria-label={`Cost per ${unit}`} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') save(); if (e.key === 'Escape') { e.stopPropagation(); setText(null); } }} />
      <Button size="icon" className="h-8 w-8" aria-label="Save cost" disabled={busy} onClick={save}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}</Button>
      <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Cancel" onClick={() => setText(null)}><X className="h-4 w-4" /></Button>
    </span>
  );
}
