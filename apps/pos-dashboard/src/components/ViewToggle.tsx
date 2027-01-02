import { LayoutGrid, List } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { ViewMode } from '../lib/prefs';
import { PhoneFreeze } from './PageFrame';

export default function ViewToggle({ mode, onChange }: { mode: ViewMode; onChange: (m: ViewMode) => void }) {
  const btn = (m: ViewMode, Icon: typeof List, label: string) => (
    <button aria-label={label} title={label} onClick={() => onChange(m)}
      className={cn('flex h-9 w-9 items-center justify-center rounded-md transition-colors',
        mode === m ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:text-foreground')}>
      <Icon className="h-4 w-4" />
    </button>
  );
  return <PhoneFreeze kind="view"><div className="flex rounded-lg border bg-card p-0.5">{btn('grid', LayoutGrid, 'Grid view')}{btn('list', List, 'List view')}</div></PhoneFreeze>;
}

export function ProductThumb({ url, name, className }: { url?: string; name: string; className?: string }) {
  return url ? (
    <img src={url} alt={name} className={cn('rounded-lg object-cover', className)} loading="lazy" />
  ) : (
    <div className={cn('flex items-center justify-center rounded-lg font-display font-semibold', `thumb-${[...name].reduce((a, c) => (a * 33 + c.charCodeAt(0)) % 997, 0) % 5}`, className)}>
      {name.slice(0, 1).toUpperCase()}
    </div>
  );
}
