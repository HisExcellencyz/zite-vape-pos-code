import { ReactNode } from 'react';
import { cn } from '@project/components/lib/utils';

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, hint, tone = 'default' }: { label: string; value: string; hint?: string; tone?: 'default' | 'primary' | 'accent' | 'danger' }) {
  return (
    <div className={cn('rounded-xl border p-5 shadow-sm',
      tone === 'primary' && 'border-transparent bg-primary text-primary-foreground',
      tone === 'accent' && 'border-transparent bg-accent text-accent-foreground',
      tone === 'danger' && 'bg-card',
      tone === 'default' && 'bg-card')}>
      <p className={cn('text-xs font-bold uppercase tracking-wide', tone === 'default' || tone === 'danger' ? 'text-muted-foreground' : 'opacity-90')}>{label}</p>
      <p className={cn('mt-2 font-display text-2xl font-semibold', tone === 'danger' && 'text-destructive')}>{value}</p>
      {hint && <p className={cn('mt-1 text-xs', tone === 'default' || tone === 'danger' ? 'text-muted-foreground' : 'opacity-90')}>{hint}</p>}
    </div>
  );
}

export function EmptyState({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      <div className="mb-3 rounded-full bg-secondary p-4 text-primary">{icon}</div>
      <p className="font-display text-lg font-semibold">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{text}</p>
    </div>
  );
}
