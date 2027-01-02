import { createContext, useContext, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '@tanstack/react-router';
import { cn } from '@project/components/lib/utils';

export type PageTab = { to: string; label: string; count?: number };
type Page = { label: string; icon: ComponentType<{ className?: string }>; split?: boolean; tabs: PageTab[] };

/** Computers: 1024 px or wider, or a narrower window used with a mouse. The same rule as .comp-only in index.css. */
const COMP = '(min-width: 1024px), (min-width: 500px) and (hover: hover) and (pointer: fine)';
type Slot = HTMLElement | null;
const Frame = createContext<{ comp: boolean; sub: Slot; setSub: (e: Slot) => void; actions: Slot; setActions: (e: Slot) => void; frozen: Slot; setFrozen: (e: Slot) => void }>({ comp: false, sub: null, setSub: () => {}, actions: null, setActions: () => {}, frozen: null, setFrozen: () => {} });

export function PageFrame({ children }: { children: ReactNode }) {
  const [comp, setComp] = useState(() => typeof window !== 'undefined' && window.matchMedia(COMP).matches);
  const [sub, setSub] = useState<Slot>(null);
  const [actions, setActions] = useState<Slot>(null);
  const [frozen, setFrozen] = useState<Slot>(null);
  useEffect(() => {
    const m = window.matchMedia(COMP), on = () => setComp(m.matches);
    on(); m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return <Frame.Provider value={{ comp, sub, setSub, actions, setActions, frozen, setFrozen }}>{children}</Frame.Provider>;
}

/** The page's name in the phone's top bar, with the open tab under it. */
export function PhoneTitle({ label, tab }: { label: string; tab?: string }) {
  const { comp } = useContext(Frame);
  return comp ? null : <div className="min-w-0 flex-1 text-center"><h1 className="truncate text-lg font-semibold leading-tight">{label}</h1>{tab && <p className="truncate text-xs font-semibold leading-tight">{tab}</p>}</div>;
}

/** The frozen header. Computers: page name, tabs and buttons. Phones: the tabs only, as the name is in the top bar. */
export function PageBar({ page, path }: { page: Page; path: string }) {
  const { comp, setSub, setActions } = useContext(Frame);
  const row = useRef<HTMLElement>(null);
  const open = page.split || page.tabs.length > 1 ? page.tabs.find((t) => (t.to === '/' ? path === '/' : path.startsWith(t.to)))?.label : undefined;
  useEffect(() => { document.title = [open, page.label, 'Sayari Matunda'].filter(Boolean).join(' · '); }, [open, page.label]);
  // Colours the whole screen, pop-ups included, for the open section (see index.css).
  useEffect(() => { document.documentElement.dataset.page = page.label.toLowerCase(); }, [page.label]);
  // On a narrow phone the tabs slide sideways: keep the open one in view.
  useEffect(() => { const on = row.current?.querySelector<HTMLElement>('[aria-current=page]'); if (row.current && on) row.current.scrollLeft = on.offsetLeft - (row.current.clientWidth - on.offsetWidth) / 2; }, [path, comp]);
  const tabs = page.tabs.length > 1 && (
    <nav ref={row} aria-label={page.label + ' tabs'} data-tour="tabs" className={cn('relative flex min-w-0 overflow-x-auto [scrollbar-width:none]', comp ? 'gap-1' : 'w-full px-1')}>
      {page.tabs.map((t) => {
        const on = t.to === '/' ? path === '/' : path.startsWith(t.to);
        return (
          <Link key={t.to} to={t.to as '/'} aria-current={on ? 'page' : undefined}
            className={cn('flex h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap border-b-[3px] text-sm font-semibold transition-colors', comp ? 'px-3' : 'flex-1 px-2', on ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}>
            {t.label}{!!t.count && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[11px] font-bold text-destructive-foreground">{t.count}</span>}
          </Link>
        );
      })}
    </nav>
  );
  if (!comp) return tabs ? <div className="page-bar shrink-0 border-b border-border bg-background">{tabs}</div> : null;
  const Icon = page.icon;
  return (
    <div className="page-bar flex shrink-0 flex-wrap items-center gap-x-5 gap-y-1 border-b border-border bg-background px-6 py-2">
      <div className="flex min-h-11 min-w-0 items-center gap-3">
        <Icon className="h-10 w-10 shrink-0 rounded-xl bg-primary p-2 text-primary-foreground shadow-md" />
        <div className="min-w-0"><div className="flex items-baseline gap-2 whitespace-nowrap text-foreground"><h1 className="text-2xl font-bold leading-tight">{page.label}</h1>{open && <span className="text-lg font-semibold leading-tight" data-open-tab><span aria-hidden="true">› </span>{open}</span>}</div><div ref={setSub} className="text-xs text-muted-foreground" /></div>
      </div>
      {tabs}
      <div ref={setActions} className="ml-auto flex flex-wrap items-center justify-end gap-2" />
    </div>
  );
}

/** The strip right under the header: whatever must stay in view while the page scrolls. */
export function FrozenStrip() {
  const { comp, setFrozen } = useContext(Frame);
  return <div ref={setFrozen} className={cn('frozen', comp ? 'frozen-comp' : 'frozen-phone')} />;
}

/** Stays in view on computers: number tiles with their filters. On phones it sits in the page as usual. */
export function CompFreeze({ children }: { children: ReactNode }) {
  const f = useContext(Frame);
  if (!f.comp) return <>{children}</>;
  return f.frozen ? createPortal(children, f.frozen) : null;
}

/** Stays in view on phones: the search box, the grid / list button or the dates. On computers it sits where it is written. */
export function PhoneFreeze({ kind, children }: { kind: 'search' | 'view' | 'dates'; children: ReactNode }) {
  const f = useContext(Frame);
  if (f.comp) return <>{children}</>;
  return f.frozen ? createPortal(<div className={'pf-' + kind}>{children}</div>, f.frozen) : null;
}

/** A page's short description and buttons: in the frozen header on computers, at the top of the page on phones. */
export function PageHeader({ subtitle, actions }: { subtitle?: ReactNode; actions?: ReactNode }) {
  const f = useContext(Frame);
  if (f.comp) return <>{f.sub && createPortal(subtitle, f.sub)}{f.actions && createPortal(actions, f.actions)}</>;
  return (
    <div className="page-actions mb-3 flex flex-wrap items-center justify-between gap-2">
      {subtitle && <div className="min-w-0 text-xs text-muted-foreground">{subtitle}</div>}
      {actions && <div className="flex min-w-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
