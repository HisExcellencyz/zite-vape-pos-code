import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, Navigate, Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { Moon, Sun, PanelLeftClose, PanelLeftOpen, Loader2 } from 'lucide-react';
import { useAuth } from 'zitejs/auth';
import { toast } from 'sonner';
import { cn } from '@project/components/lib/utils';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@project/components/ui/sheet';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@project/components/ui/alert-dialog';
import { useAccess } from './lib/access';
import { LOGO_URL, BADGE_URL, COVER_URL, errMsg } from './lib/format';
import { usePanel } from './hooks/usePanel';
import { archiveToSheets } from './functions/archiveToSheets.functions';
import { useTheme } from './lib/prefs';
import { ArchiveIcon, BellIcon, MoreIcon, TutorialIcon } from './components/AppIcons';
import { PageBar, PageFrame, PhoneTitle } from './components/PageFrame';
import { canOpen, isTab, menuItems, PAGES, pagesFor } from './lib/pages';

const usePath = () => useRouterState({ select: (st) => st.location.pathname });
const useNav = () => { const { can } = useAccess(); return pagesFor(can); };
type NavPage = ReturnType<typeof useNav>[number];
const onPage = (p: Pick<NavPage, 'tabs'>, path: string) => p.tabs.some((t) => isTab(path, t.to));
/** Purchases waiting for this person are counted on the page that holds them. */
const holdsArrivals = (p: Pick<NavPage, 'tabs'>) => p.tabs.some((t) => t.to === '/purchases');

function Count({ n, className }: { n: number; className?: string }) {
  if (!n) return null;
  return <span className={cn('flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[11px] font-bold text-destructive-foreground', className)}>{n}</span>;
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
  const path = usePath();
  const { user } = useAuth();
  const [dark, setDark] = useTheme();
  const { can } = useAccess();
  const items = useNav();
  const sections = [...new Set(items.map((p) => p.section))];
  const archive = useArchive();
  const initial = (user?.firstName?.[0] || user?.email?.[0] || 'U').toUpperCase();
  return (
    <div className="side-fresh flex h-full flex-col text-sidebar-foreground">
      {/* Open: the wide logo. Closed: the round badge. */}
      <div className={cn('overflow-hidden rounded-2xl bg-white shadow-md', collapsed ? 'mx-2 my-3 p-1' : 'm-3 p-1.5')}>
        <img src={collapsed ? BADGE_URL : LOGO_URL} alt="Sayari Matunda" className={cn('w-full object-contain', collapsed ? 'h-12' : 'panel-logo h-24')} />
      </div>
      <nav className="panel-nav flex-1 space-y-3 overflow-y-auto px-3" aria-label="Menu">
        {sections.map((name) => (
          <div key={name} className="space-y-1">
            {collapsed ? <div className="mx-auto h-px w-6 bg-sidebar-border" /> : <p className="px-3 text-[10px] font-bold opacity-70">{name}</p>}
            {items.filter((p) => p.section === name).flatMap(menuItems).map((p) => (
              <Link key={p.label} to={p.tabs[0].to as '/'} title={p.label} data-page={p.page.toLowerCase()} aria-current={onPage(p, path) ? 'page' : undefined}
                className={cn('menu-link relative flex items-center gap-3 rounded-xl py-2.5 text-sm font-semibold transition-colors', collapsed ? 'justify-center px-0' : 'px-3')}>
                <p.icon className="h-5 w-5 shrink-0" />{!collapsed && <span className="flex-1">{p.label}</span>}
                {holdsArrivals(p) && <Count n={arrivals} className={collapsed ? 'absolute right-0 top-0' : ''} />}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      {can('archive', 'create') && <div className="px-3 py-2">
        <button onClick={archive.ask} disabled={archive.busy} title="Copy all data to Google Sheets. Old records are removed only when the database is almost full."
          className={cn('flex w-full items-center gap-3 rounded-xl bg-sidebar-accent py-2.5 text-sm font-semibold transition hover:brightness-110 disabled:opacity-60', collapsed ? 'justify-center' : 'px-3')}>
          {archive.busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArchiveIcon className="h-5 w-5 shrink-0" />}
          {!collapsed && (archive.busy ? 'Archivingâ€¦' : 'Archive Now')}
        </button>
      </div>}
      <div className={cn('m-3 mt-2 flex rounded-xl border border-sidebar-border p-2', collapsed ? 'flex-col items-center gap-2' : 'items-center gap-1')}>
        <div className={cn('flex min-w-0 items-center gap-2', !collapsed && 'flex-1')} title={user?.email}>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-xs font-bold text-sidebar-primary-foreground">{initial}</span>
          {!collapsed && <span className="min-w-0"><span className="block truncate text-xs font-semibold">{user?.firstName || user?.name || user?.email}</span>
            <span className="block truncate text-[10px] opacity-70">{user?.email}</span></span>}
        </div>
        <button onClick={() => setDark(!dark)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md hover:bg-sidebar-accent" title="Toggle light / dark mode">
          {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
        {/* Open: icons and names. Collapsed: icons only. The right-most button when open, the lowest when collapsed. */}
        <button onClick={onToggle} aria-expanded={!collapsed} aria-label={collapsed ? 'Open the menu' : 'Collapse the menu'} title={collapsed ? 'Open the menu: icons and names' : 'Collapse the menu: icons only'} data-tour="panel"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition hover:bg-sidebar-accent">
          {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
        </button>
      </div>
      {archive.dialog}
    </div>
  );
}

/** Phones and tablets: logo, page name and bell on top. */
function PhoneTop({ arrivals, label, tab }: { arrivals: number; label: string; tab?: string }) {
  const nav = useNavigate();
  const { can } = useAccess();
  return (
    <header className="side-fresh flex items-center gap-2 px-3 py-2 text-sidebar-foreground phone-only">
      <span className="shrink-0 rounded-xl bg-white px-1.5 py-0.5"><img src={LOGO_URL} alt="Sayari Matunda" className="h-11" /></span>
      <PhoneTitle label={label} tab={tab} />
      {can('purchases') ? (
        <button onClick={() => nav({ to: '/purchases' })} className="relative flex shrink-0 flex-col items-center gap-0.5 px-1 text-[10px] font-medium leading-none" aria-label={arrivals ? `${arrivals} deliveries to confirm` : 'No deliveries to confirm'} title="Deliveries to confirm">
          <BellIcon className="h-6 w-6" />Arrivals<Count n={arrivals} className="absolute right-0 -top-1.5" />
        </button>
      ) : <span className="w-8 shrink-0" />}
    </header>
  );
}

/** Phones and tablets: icons at the bottom, everything else under More. */
function MobileBars({ arrivals }: { arrivals: number }) {
  const path = usePath();
  const { user } = useAuth();
  const { can } = useAccess();
  const [dark, setDark] = useTheme();
  const [more, setMore] = useState(false);
  useEffect(() => { document.documentElement.classList.toggle('zite-badge', !!(window as { __ziteBranding?: boolean }).__ziteBranding); }, []);
  const archive = useArchive();
  const items = useNav();
  const main = items.filter((n) => n.main), rest = items.filter((n) => !n.main && n.tabs[0].areas.length).flatMap(menuItems);
  const tutorial = isTab(path, '/tutorial');
  const tab = 'relative flex h-14 flex-1 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium leading-none transition';
  const tabOn = 'font-bold text-primary', tabOff = 'text-muted-foreground';
  const tile = 'flex flex-col items-center gap-2 rounded-2xl border bg-card p-3 text-center text-xs font-semibold shadow-sm';
  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-30 flex gap-1 border-t bg-card/95 px-2 pt-1 shadow-[0_-6px_20px_rgb(20_60_20/0.14)] backdrop-blur pb-[max(0.25rem,env(safe-area-inset-bottom))] phone-only" aria-label="Main">
        {main.map((p) => (
          <Link key={p.label} to={p.tabs[0].to as '/'} aria-label={p.label} title={p.label} data-page={p.label.toLowerCase()} aria-current={onPage(p, path) ? 'page' : undefined} className={cn(tab, 'bar-link', onPage(p, path) && 'font-bold')}>
            <span className="relative"><p.icon className="h-6 w-6" />{holdsArrivals(p) && <Count n={arrivals} className="absolute -right-3.5 -top-1.5" />}</span>{p.label}
          </Link>
        ))}
        <button onClick={() => setMore(true)} aria-label="More" title="More" className={cn(tab, rest.some((n) => onPage(n, path)) || tutorial ? tabOn : tabOff)}><MoreIcon className="h-6 w-6" />More</button>
      </nav>
      <Sheet open={more} onOpenChange={setMore}>
        <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-3xl">
          <SheetHeader><SheetTitle className="truncate font-display">{user?.firstName || user?.name || 'More'}</SheetTitle></SheetHeader>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {rest.map((p) => (
              <Link key={p.label} to={p.tabs[0].to as '/'} data-page={p.page.toLowerCase()} onClick={() => setMore(false)} className={cn(tile, onPage(p, path) && 'ring-2 ring-primary')}><p.icon className="h-6 w-6 text-primary" />{p.label}</Link>
            ))}
            {can('archive', 'create') && <button className={tile} disabled={archive.busy} onClick={() => { setMore(false); archive.ask(); }}><ArchiveIcon className="h-6 w-6 text-primary" />Archive Now</button>}
            <button className={tile} onClick={() => setDark(!dark)}>{dark ? <Sun className="h-6 w-6 text-primary" /> : <Moon className="h-6 w-6 text-primary" />}{dark ? 'Light mode' : 'Dark mode'}</button>
            <Link to="/tutorial" onClick={() => setMore(false)} className={cn(tile, tutorial && 'ring-2 ring-primary')}><TutorialIcon className="h-6 w-6 text-primary" />Tutorial</Link>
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
      ? `${fresh[0].createdBy} made purchase order #${fresh[0].purchaseNumber}${fresh[0].supplierName ? ` from ${fresh[0].supplierName}` : ''}. Confirm what arrived.`
      : `${fresh.length} purchase orders are waiting for you to confirm what arrived.`;
    toast.info(text, { duration: 12000, action: { label: 'Confirm', onClick: () => nav({ to: '/purchases' }) } });
    if ('Notification' in window && Notification.permission === 'granted') {
      // Phones only allow notifications from an installed app's worker and throw here; the message above still shows.
      try { new Notification('Sayari Matunda', { body: text, icon: BADGE_URL }); } catch {}
    }
  }, [arrivals, nav]);
  return arrivals.length;
}

function Layout() {
  const { collapsed, toggle } = usePanel('sayari-sidebar');
  const arrivals = useArrivalAlerts();
  const path = usePath();
  const page = useNav().find((p) => onPage(p, path));
  // The header's height, for whatever must stay just below it.
  const head = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = head.current; if (!el) return;
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--head', `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="flex min-h-screen" style={{ '--side': collapsed ? '4.5rem' : '16rem' } as CSSProperties}>
      <aside className={cn('comp-only sticky top-0 hidden h-screen shrink-0 transition-[width] duration-300', collapsed ? 'w-[4.5rem]' : 'w-64')}><Sidebar collapsed={collapsed} onToggle={toggle} arrivals={arrivals} /></aside>
      <PageFrame>
        <div className="min-w-0 flex-1">
          {/* Frozen: stays in view while the page scrolls under it. */}
          <div ref={head} className="sticky top-0 z-30 shadow-sm">
            <PhoneTop arrivals={arrivals} label={page?.label ?? ''} tab={page && (page.split || page.tabs.length > 1) ? page.tabs.find((t) => isTab(path, t.to))?.label : undefined} />
            {page && <PageBar path={path} page={{ ...page, tabs: page.tabs.map((t) => ({ ...t, count: t.to === '/purchases' ? arrivals : 0 })) }} />}
          </div>
          <MobileBars arrivals={arrivals} />
          <main className="mx-auto max-w-7xl p-3 pb-24 sm:p-4 sm:pb-24 lg:p-6">
            <Guarded />
          </main>
        </div>
      </PageFrame>
    </div>
  );
}

/** Shows the page only when the user's role allows its area. */
function Guarded() {
  const path = usePath();
  const { loaded, can } = useAccess();
  const tab = PAGES.flatMap((p) => p.tabs).find((t) => isTab(path, t.to));
  if (!loaded) return null;
  if (tab && !canOpen(tab, can)) {
    // The app opens on the Dashboard: people whose role leaves it out go to their first page instead.
    const first = pagesFor(can).find((p) => p.tabs[0].areas.length);
    if (path === '/' && first) return <Navigate to={first.tabs[0].to as '/'} replace />;
    return <p className="py-20 text-center text-sm text-muted-foreground">Your role doesn't have access to this page.</p>;
  }
  return <Outlet />;
}

/** The landing screen, while the app opens: the cover picture. Its logo is at the top centre, so that part always shows, on phones too. */
function Landing() {
  return (
    <div className="relative flex min-h-dvh items-end justify-center overflow-hidden pb-[12vh]">
      <img src={COVER_URL} alt="Sayari Matunda" className="absolute inset-0 h-full w-full object-cover object-top" />
      <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/60 to-transparent" />
      <p className="relative flex items-center gap-3 rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-black shadow-xl"><Loader2 className="h-5 w-5 animate-spin" />Loading...</p>
    </div>
  );
}

export default function App() {
  const { isLoading } = useAuth();
  const { waiting } = useAccess();
  if (isLoading || waiting) return <Landing />;
  return <Layout />;
}
