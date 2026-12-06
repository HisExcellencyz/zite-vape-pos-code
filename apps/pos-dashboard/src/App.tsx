import { Link, Outlet, useRouterState } from '@tanstack/react-router';
import { useAccess } from './lib/access';
import { useState } from 'react';
import { LayoutDashboard, ShoppingBasket, Package, Users, ReceiptText, Trash2, Menu, X, Moon, Sun, ChevronLeft, ChevronRight, FileSpreadsheet, Loader2, FileBarChart, Settings as SettingsIcon } from 'lucide-react';
import { useAuth } from 'zitejs/auth';
import { cn } from '@project/components/lib/utils';
import { LOGO_URL, BADGE_URL, errMsg } from './lib/format';
import { archiveToSheets } from './functions/archiveToSheets.functions';
import { toast } from 'sonner';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@project/components/ui/alert-dialog';
import { useTheme } from './lib/prefs';

const NAV: { to: '/' | '/pos' | '/inventory' | '/customers' | '/sales' | '/spoilage' | '/reports' | '/settings'; label: string; icon: typeof LayoutDashboard; area: string; alt?: string }[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, area: 'dashboard' },
  { to: '/pos', label: 'Point of Sale', icon: ShoppingBasket, area: 'pos' },
  { to: '/inventory', label: 'Inventory', icon: Package, area: 'inventory' },
  { to: '/customers', label: 'Customers & Debt', icon: Users, area: 'customers' },
  { to: '/sales', label: 'Sales History', icon: ReceiptText, area: 'sales' },
  { to: '/spoilage', label: 'Spoilage Log', icon: Trash2, area: 'spoilage' },
  { to: '/reports', label: 'Reports', icon: FileBarChart, area: 'reports' },
  { to: '/settings', label: 'Settings', icon: SettingsIcon, area: 'settings', alt: 'users' },
];

function Sidebar({ onNav, collapsed = false, onToggle }: { onNav?: () => void; collapsed?: boolean; onToggle?: () => void }) {
  const { user } = useAuth();
  const [dark, setDark] = useTheme();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const { can } = useAccess();
  const initial = (user?.firstName?.[0] || user?.email?.[0] || 'U').toUpperCase();

  const archive = async () => {
    setArchiving(true);
    try {
      const r = await archiveToSheets({ data: {} });
      toast.success(r.message, { action: { label: 'Open sheet', onClick: () => window.open(r.url, '_blank') } });
    } catch (e) { toast.error(errMsg(e)); } finally { setArchiving(false); }
  };

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className={cn('m-3 rounded-xl bg-white shadow-md', collapsed ? 'p-1' : 'p-2')}>
        <img src={collapsed ? BADGE_URL : LOGO_URL} alt="Sayari Matunda" className={cn('w-full object-contain', collapsed ? 'h-9' : 'h-14')} />
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {NAV.filter(n => can(n.area) || (!!n.alt && can(n.alt))).map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} activeOptions={{ exact: to === '/' }} onClick={onNav} title={collapsed ? label : undefined}
            className={cn('flex items-center gap-3 rounded-lg py-2.5 text-sm font-semibold transition-colors', collapsed ? 'justify-center px-0' : 'px-3')}
            activeProps={{ className: 'bg-sidebar-primary text-sidebar-primary-foreground shadow' }}
            inactiveProps={{ className: 'hover:bg-sidebar-accent' }}>
            <Icon className="h-4 w-4 shrink-0" />{!collapsed && label}
          </Link>
        ))}
      </nav>
      {can('archive', 'create') && <div className="px-3 pb-2">
        <button onClick={() => setConfirmOpen(true)} disabled={archiving}
          title="Copy all data to Google Sheets; records older than 3 months are then removed from the app"
          className={cn('flex w-full items-center justify-center gap-2 rounded-lg bg-sidebar-accent py-2 text-sm font-semibold transition hover:brightness-110 disabled:opacity-60', collapsed && 'h-10')}>
          {archiving ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4" />}
          {!collapsed && (archiving ? 'Archiving…' : 'Archive Now')}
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
        {onToggle && (
          <button onClick={onToggle} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md hover:bg-sidebar-accent" title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Archive to Google Sheets now?</AlertDialogTitle>
            <AlertDialogDescription>All data is copied to the Sayari Matunda archive sheet. Sales, stock receipts, debt payments and spoilage entries older than 3 months are then removed from the app.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={archive}>Archive now</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Layout() {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('sayari-sidebar') === 'collapsed');
  const toggle = () => { localStorage.setItem('sayari-sidebar', collapsed ? 'open' : 'collapsed'); setCollapsed(!collapsed); };
  return (
    <div className="flex min-h-screen">
      <aside className={cn('sticky top-0 hidden h-screen shrink-0 transition-[width] duration-300 lg:block', collapsed ? 'w-[4.5rem]' : 'w-64')}><Sidebar collapsed={collapsed} onToggle={toggle} /></aside>
      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64"><Sidebar onNav={() => setOpen(false)} /></div>
          <button className="flex-1 bg-black/40" onClick={() => setOpen(false)} aria-label="Close menu"><X className="ml-2 mt-2 h-6 w-6 text-white" /></button>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <header className="flex items-center gap-3 border-b bg-card px-4 py-3 lg:hidden">
          <button onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="h-6 w-6" /></button>
          <img src={LOGO_URL} alt="Sayari Matunda" className="h-8" />
        </header>
        <main className="mx-auto max-w-7xl p-4 md:p-6">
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
  if (item && !can(item.area) && !(item.alt && can(item.alt))) {
    return <p className="py-20 text-center text-sm text-muted-foreground">Your role doesn't have access to this page.</p>;
  }
  return <Outlet />;
}

export default function App() {
  const { isLoading } = useAuth();
  if (isLoading) return null;
  return (
<Layout />
  );
}
