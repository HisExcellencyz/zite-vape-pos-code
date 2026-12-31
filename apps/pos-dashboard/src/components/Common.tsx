import type { ComponentType, ReactNode } from 'react';
import { ArrowUpDown, Loader2 } from 'lucide-react';
import { Button, type ButtonProps } from '@project/components/ui/button';
import { cn } from '@project/components/lib/utils';
import type { AppIcon } from './AppIcons';

export function PageHeader({ title, subtitle, actions, icon: Icon }: { title: string; subtitle?: string; actions?: ReactNode; icon?: AppIcon }) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3 sm:mb-6 sm:items-end">
      <div className="flex min-w-0 items-center gap-3">
        {Icon && <Icon className="hidden h-8 w-8 shrink-0 text-primary sm:block" />}
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex min-w-0 flex-wrap justify-end gap-2 sm:shrink-0">{actions}</div>}
    </div>
  );
}

/** An icon with its name: small and underneath on phones, beside it on larger screens. `short` is the phone name. */
export function ActionButton({ icon: Icon, label, short, busy, className, ...props }: { icon: ComponentType<{ className?: string }>; label: string; short?: string; busy?: boolean } & Omit<ButtonProps, 'children'>) {
  return (
    <Button title={label} aria-label={label} className={cn('h-12 min-w-[3.25rem] flex-col gap-1 px-1.5 text-[10px] font-medium leading-none sm:h-10 sm:min-w-0 sm:flex-row sm:gap-2 sm:px-4 sm:text-sm', className)} {...props} disabled={busy || props.disabled}>
      {busy ? <Loader2 className="h-5 w-5 animate-spin sm:h-4 sm:w-4" /> : <Icon className="h-5 w-5 sm:h-4 sm:w-4" />}
      <span className="sm:hidden">{short || label}</span><span className="hidden sm:inline">{label}</span>
    </Button>
  );
}

type Tone = 'default' | 'primary' | 'accent' | 'danger';
/** primary = the number that matters most on the page: a full-colour tile that spans the row on phones. */
export function StatCard({ label, value, hint, tone = 'default', icon: Icon, onClick }: { label: string; value: string; hint?: string; tone?: Tone; icon?: AppIcon; onClick?: () => void }) {
  const strong = tone === 'primary' || tone === 'accent';
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag onClick={onClick} className={cn('relative w-full overflow-hidden rounded-2xl border p-4 text-left shadow-sm sm:p-5',
      onClick && 'transition hover:-translate-y-0.5 hover:shadow-md',
      tone === 'primary' && 'tile-hero col-span-2 border-transparent text-white shadow-lg lg:col-span-1',
      tone === 'accent' && 'tile-warm border-transparent text-accent-foreground shadow-md',
      tone === 'danger' && 'tile-loss', tone === 'default' && 'bg-card')}>
      {Icon && <Icon className={cn('absolute right-4 top-4 h-5 w-5', tone === 'primary' && 'h-7 w-7 lg:h-5 lg:w-5', tone === 'default' && 'text-primary', tone === 'danger' && 'text-destructive')} />}
      <p className={cn('pr-7 text-[11px] font-bold uppercase tracking-wide sm:text-xs', strong ? 'opacity-90' : 'text-muted-foreground')}>{label}</p>
      <p className={cn('mt-2 break-words font-display font-semibold leading-tight', tone === 'primary' ? 'text-3xl lg:text-2xl xl:text-[1.7rem]' : 'text-xl sm:text-2xl', tone === 'danger' && 'text-destructive')}>{value}</p>
      {hint && <p className={cn('mt-1 text-xs', strong ? 'opacity-90' : 'text-muted-foreground')}>{hint}</p>}
    </Tag>
  );
}

export function EmptyState({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
      <div className="mb-3 rounded-full bg-secondary p-4 text-primary">{icon}</div>
      <p className="font-display text-lg font-semibold">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

/** One record as a tappable card, used in place of a table row on phones. */
export function RowCard({ title, sub, value, note, lead, onClick, children }: { title: ReactNode; sub?: ReactNode; value?: ReactNode; note?: ReactNode; lead?: ReactNode; onClick?: () => void; children?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 p-3">
      <button type="button" disabled={!onClick} onClick={onClick} className="flex min-w-0 flex-1 items-center gap-3 text-left">
        {lead}
        <span className="min-w-0 flex-1"><span className="block truncate font-bold">{title}</span>{sub && <span className="block truncate text-xs text-muted-foreground">{sub}</span>}</span>
        <span className="shrink-0 text-right"><span className="block font-bold">{value}</span>{note && <span className="block text-xs text-muted-foreground">{note}</span>}</span>
      </button>
      {children}
    </div>
  );
}

export type Sort<K extends string> = { key: K; dir: 1 | -1 };
/** Sort choices for the card lists, where there are no column headers to tap. */
export function SortChips<K extends string>({ options, sort, onChange, className }: { options: [K, string][]; sort: Sort<K>; onChange: (s: Sort<K>) => void; className?: string }) {
  return (
    <div className={cn('flex gap-1.5 overflow-x-auto pb-1', className)}>
      {options.map(([k, label]) => (
        <Button key={k} size="sm" variant={sort.key === k ? 'secondary' : 'ghost'} className="h-8 shrink-0 gap-1 px-2.5 text-xs" onClick={() => onChange({ key: k, dir: sort.key === k ? (-sort.dir as 1 | -1) : 1 })}>
          {label}{sort.key === k ? (sort.dir === 1 ? ' ↑' : ' ↓') : <ArrowUpDown className="h-3 w-3 opacity-50" />}
        </Button>
      ))}
    </div>
  );
}
export const bySort = <T, K extends keyof T & string>(sort: Sort<K>) => (a: T, b: T) => (a[sort.key] > b[sort.key] ? 1 : a[sort.key] < b[sort.key] ? -1 : 0) * sort.dir;
