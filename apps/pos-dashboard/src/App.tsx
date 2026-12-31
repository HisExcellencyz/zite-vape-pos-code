import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { Moon, Sun, PanelLeftClose, PanelLeftOpen, Loader2 } from 'lucide-react';
import { useAuth } from 'zitejs/auth';
import { toast } from 'sonner';
import { cn } from '@project/components/lib/utils';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@project/components/ui/sheet';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@project/components/ui/alert-dialog';
import { useAccess } from './lib/access';
import { LOGO_URL, BADGE_URL, errMsg } from './lib/format';
import { archiveToSheets } from './functions/archiveToSheets.functions';
import { useTheme } from './lib/prefs';
import {
  ArchiveIcon, BellIcon, CustomersIcon, DashboardIcon, InventoryIcon, MoreIcon, PosIcon, PurchasesIcon, ReportsIcon, SalesIcon,
  SettingsIcon, SpoilageIcon, StockTakeIcon, TutorialIcon, type AppIcon,
} from './components/AppIcons';

type To = '/' | '/pos' | '/inventory' | '/purchases' | '/stock-take' | '/customers' | '/sales' | '/spoilage' | '/reports' | '/settings' | '/tutorial';
/** main = in the phone's bottom bar; the rest are under More. No area = open to everyone. Tutorial stays last. */
const NAV: { to: To; label: string; short?: string; icon: AppIcon; area?: string; alt?: string; main?: boolean }[] = [
  { to: '/', label: 'Dashboard', icon: DashboardIcon, area: 'dashboard', main: true },
  { to: '/pos', label: 'Point of Sale', short: 'Sell', icon: PosIcon, area: 'pos', main: true },
  { to: '/inventory', label: 'Inventory', icon: InventoryIcon, area: 'inventory', main: true },
  { to: '/purchases', label: 'Purchases', icon: PurchasesIcon, area: 'purchases', main: true },
  { to: '/stock-take', label: 'Stock Take', icon: StockTakeIcon, area: 'stocktake' },
  { to: '/customers', label: 'Customers & Debt', short: 'Customers', icon: CustomersIcon, area: 'customers' },
  { to: '/sales', label: 'Sales History', short: 'Sales', icon: SalesIcon, area: 'sales' },
  { to: '/spoilage', label: 'Spoilage Log', short: 'Spoilage', icon: SpoilageIcon, area: 'spoilage' },
  { to: '/reports', label: 'Reports', icon: ReportsIcon, area: 'reports' },
  { to: '/settings', label: 'Settings', icon: SettingsIcon, area: 'settings', alt: 'users' },
  { to: '/tutorial', label: 'Tutorial', icon: TutorialIcon },
];

const useNav = () => { const { can } = useAccess(); return NAV.filter((n) => !n.area || can(n.area) || (!!n.alt && can(n.alt))); };

function Count({ n, className }: { n: number; className?: string }) {
  if (!n) return null;
  return <span className={cn('flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[11px] font-bold text-white', className)}>{n}</span>;
}

/** The archive button's question and action, shared by the sidebar and the phone menu. */
function useArchive() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      const r = await archiveToSheets({ data: {} });
      toast.success(r.message, { duration: 10000, action: { label: 'Open sheet', onClick: () => window.open(r.url, '_blank') } });
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  const dialog = (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="w-[calc(100%-2rem)] rounded-2xl">
        <AlertDialogHeader><AlertDialogTitle>Archive to Google Sheets now?</AlertDialogTitle>
          <AlertDialogDescription>All data is copied to the Sayari Matunda archive sheet. Nothing is removed from the app unless the database is at least 90% full; only then are records older than 3 months removed.</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={run}>Archive now</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
  return { ask: () => setOpen(true), busy, dialog };
}

function Sidebar({ collapsed, onToggle, arrivals }: { collapsed: boolean; onToggle: () => void; arrivals: number }) {
  const { user } = useAuth();
  const [dark, setDark] = useTheme();
  const { can } = useAccess();
  const items = useNav();
  const archive = useArchive();
  const initial = (user?.firstName?.[0] || user?.email?.[0] || 'U').toUpperCase();
  return (
    <div className="side-fresh flex h-full flex-col text-sidebar-foreground">
      {/* Open: the wide logo. Closed: the round badge. */}
      <div className={cn('rounded-2xl bg-white shadow-md', collapsed ? 'mx-2 my-3 p-1' : 'm-3 p-1.5')}>
        <img src={collapsed ? BADGE_URL : LOGO_URL} alt="Sayari Matunda" className={cn('w-full object-contain', collapsed ? 'h-12' : 'panel-logo h-24')} />
      </div>
      <div className="px-3 pb-2">
        <button onClick={onToggle} aria-expanded={!collapsed} aria-label={collapsed ? 'Open the menu' : 'Collapse the menu'} title={collapsed ? 'Open the menu: icons and names' : 'Collapse the menu: icons only'} data-tour="panel"
          className={cn('flex h-9 w-full items-center gap-3 rounded-xl border border-sidebar-border text-xs font-semibold transition hover:bg-sidebar-accent', collapsed ? 'justify-center' : 'px-3')}>
          {collapsed ? <PanelLeftOpen className="h-5 w-5 shrink-0" /> : <PanelLeftClose className="h-5 w-5 shrink-0" />}{!collapsed && 'Collapse menu'}
        </button>
      </div>
      <nav className="panel-nav flex-1 space-y-1 overflow-y-auto px-3">
        {items.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} activeOptions={{ exact: to === '/' }} title={label}
            className={cn('relative flex items-center gap-3 rounded-xl py-2.5 text-sm font-semibold transition-colors', collapsed ? 'justify-center px-0' : 'px-3')}
            activeProps={{ className: 'bg-sidebar-primary text-sidebar-primary-foreground shadow-md' }}
            inactiveProps={{ className: 'hover:bg-sidebar-accent' }}>
            <Icon className="h-5 w-5 shrink-0" />{!collapsed && <span className="flex-1">{label}</span>}
            {to === '/purchases' && <Count n={arrivals} className={collapsed ? 'absolute right-0 top-0' : ''} />}
          </Link>
        ))}
      </nav>
      {can('archive', 'create') && <div className="px-3 py-2">
        <button onClick={archive.ask} disabled={archive.busy} title="Copy all data to Google Sheets. Old records are removed only when the database is almost full."
          className={cn('flex w-full items-center gap-3 rounded-xl bg-sidebar-accent py-2.5 text-sm font-semibold transition hover:brightness-110 disabled:opacity-60', collapsed ? 'justify-center' : 'px-3')}>
          {archive.busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArchiveIcon className="h-5 w-5 shrink-0" />}
          {!collapsed && (archive.busy ? 'Archiving…' : 'Archive Now')}
        </button>
      </div>}
      <div className={cn('m-3 mt-1 flex gap-1 rounded-xl border border-sidebar-border p-2', collapsed ? 'flex-col items-center' : 'items-center')}>
        <div className={cn('flex min-w-0 items-center gap-2', !collapsed && 'flex-1')} title={user?.email}>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-xs font-bold text-sidebar-primary-foreground">{initial}</span>
          {!collapsed && <span className="min-w-0"><span className="block truncate text-xs font-semibold">{user?.firstName || user?.name || user?.email}</span>
            <span className="block truncate text-[10px] opacity-70">{user?.email}</span></span>}
        </div>
        <button onClick={() => setDark(!dark)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md hover:bg-sidebar-accent" title="Toggle light / dark mode">
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
      {archive.dialog}
    </div>
  );
}

/** Phones and tablets: logo and bell on top, icons at the bottom, everything else under More. */
function MobileBars({ arrivals }: { arrivals: number }) {
  const path = useRouterState({ select: (st) => st.location.pathname });
  const nav = useNavigate();
  const { user } = useAuth();
  const { can } = useAccess();
  const [dark, setDark] = useTheme();
  const [more, setMore] = useState(false);
  useEffect(() => { document.documentElement.classList.toggle('zite-badge', !!(window as { __ziteBranding?: boolean }).__ziteBranding); }, []);
  const archive = useArchive();
  const items = useNav();
  const main = items.filter((n) => n.main), rest = items.filter((n) => !n.main && n.area);
  const on = (to: string) => (to === '/' ? path === '/' : path.startsWith(to));
  const tab = 'relative flex h-14 flex-1 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium leading-none transition';
  const tabOn = 'font-bold text-primary', tabOff = 'text-muted-foreground';
  const tile = 'flex flex-col items-center gap-2 rounded-2xl border bg-card p-3 text-center text-xs font-semibold shadow-sm';
  return (
    <>
      <header className="side-fresh sticky top-0 z-30 flex items-center gap-2 px-3 py-2 text-sidebar-foreground shadow-md lg:hidden">
        <span className="rounded-xl bg-white px-1.5 py-0.5"><img src={LOGO_URL} alt="Sayari Matunda" className="h-11" /></span>
        <span className="flex-1" />
        {can('purchases') && (
          <button onClick={() => nav({ to: '/purchases' })} className="relative flex flex-col items-center gap-0.5 px-1 text-[10px] font-medium leading-none" aria-label={arrivals ? `${arrivals} deliveries to confirm` : 'No deliveries to confirm'} title="Deliveries to confirm">
            <BellIcon className="h-6 w-6" />Arrivals<Count n={arrivals} className="absolute right-0 -top-1.5" />
          </button>
        )}
      </header>
      <nav className="fixed inset-x-0 bottom-0 z-30 flex gap-1 border-t bg-card/95 px-2 pt-1 shadow-[0_-6px_20px_rgb(20_60_20/0.12)] backdrop-blur pb-[max(0.25rem,env(safe-area-inset-bottom))] lg:hidden" aria-label="Main">
        {main.map(({ to, label, short, icon: Icon }) => (
          <Link key={to} to={to} aria-label={label} title={label} className={cn(tab, on(to) ? tabOn : tabOff)}>
            <span className="relative"><Icon className="h-6 w-6" />{to === '/purchases' && <Count n={arrivals} className="absolute -right-3.5 -top-1.5" />}</span>{short || label}
          </Link>
        ))}
        <button onClick={() => setMore(true)} aria-label="More" title="More" className={cn(tab, rest.some((n) => on(n.to)) || on('/tutorial') ? tabOn : tabOff)}><MoreIcon className="h-6 w-6" />More</button>
      </nav>
      <Sheet open={more} onOpenChange={setMore}>
        <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-3xl">
          <SheetHeader><SheetTitle className="truncate font-display">{user?.firstName || user?.name || 'More'}</SheetTitle></SheetHeader>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {rest.map(({ to, label, short, icon: Icon }) => (
              <Link key={to} to={to} onClick={() => setMore(false)} className={cn(tile, on(to) && 'ring-2 ring-primary')}><Icon className="h-6 w-6 text-primary" />{short || label}</Link>
            ))}
            {can('archive', 'create') && <button className={tile} disabled={archive.busy} onClick={() => { setMore(false); archive.ask(); }}><ArchiveIcon className="h-6 w-6 text-primary" />Archive Now</button>}
            <button className={tile} onClick={() => setDark(!dark)}>{dark ? <Sun className="h-6 w-6 text-primary" /> : <Moon className="h-6 w-6 text-primary" />}{dark ? 'Light mode' : 'Dark mode'}</button>
            <Link to="/tutorial" onClick={() => setMore(false)} className={cn(tile, on('/tutorial') && 'ring-2 ring-primary')}><TutorialIcon className="h-6 w-6 text-primary" />Tutorial</Link>
          </div>
        </SheetContent>
      </Sheet>
      {archive.dialog}
    </>
  );
}

/** Tells this user about new purchases to confirm: once per purchase, in the app and as a browser notification if allowed. */
function useArrivalAlerts() {
  const { arrivals } = useAccess();
  const nav = useNavigate();
  const told = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (told.current === null) { try { told.current = new Set(JSON.parse(localStorage.getItem('sayari-arrivals-told') || '[]')); } catch { told.current = new Set(); } }
    const fresh = arrivals.filter((a) => !told.current!.has(a.id));
    if (!fresh.length) return;
    fresh.forEach((a) => told.current!.add(a.id));
    localStorage.setItem('sayari-arrivals-told', JSON.stringify([...told.current].slice(-200)));
    const text = fresh.length === 1
      ? `${fresh[0].createdBy} made purchase #${fresh[0].purchaseNumber}${fresh[0].supplierName ? ` from ${fresh[0].supplierName}` : ''}. Confirm what arrived.`
      : `${fresh.length} purchases are waiting for you to confirm what arrived.`;
    toast.info(text, { duration: 12000, action: { label: 'Confirm', onClick: () => nav({ to: '/purchases' }) } });
    if ('Notification' in window && Notification.permission === 'granted') {
      // Phones only allow notifications from an installed app's worker and throw here; the message above still shows.
      try { new Notification('Sayari Matunda', { body: text, icon: BADGE_URL }); } catch {}
    }
  }, [arrivals, nav]);
  return arrivals.length;
}

function Layout() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('sayari-sidebar') === 'collapsed');
  const toggle = () => { localStorage.setItem('sayari-sidebar', collapsed ? 'open' : 'collapsed'); setCollapsed(!collapsed); };
  const arrivals = useArrivalAlerts();
  return (
    <div className="flex min-h-screen">
      <aside className={cn('sticky top-0 hidden h-screen shrink-0 transition-[width] duration-300 lg:block', collapsed ? 'w-[4.5rem]' : 'w-64')}><Sidebar collapsed={collapsed} onToggle={toggle} arrivals={arrivals} /></aside>
      <div className="min-w-0 flex-1">
        <MobileBars arrivals={arrivals} />
        <main className="mx-auto max-w-7xl p-3 pb-24 sm:p-4 sm:pb-24 lg:p-6">
          <Guarded />
        </main>
      </div>
    </div>
  );
}

/** Shows the page only when the user's role allows its area. */
function Guarded() {
  const path = useRouterState({ select: st => st.location.pathname });
  const { loaded, can } = useAccess();
  const item = NAV.find(n => (n.to === '/' ? path === '/' : path.startsWith(n.to)));
  if (!loaded) return null;
  if (item?.area && !can(item.area) && !(item.alt && can(item.alt))) {
    return <p className="py-20 text-center text-sm text-muted-foreground">Your role doesn't have access to this page.</p>;
  }
  return <Outlet />;
}

export default function App() {
  const { isLoading } = useAuth();
  if (isLoading) return null;
  return <Layout />;
}
