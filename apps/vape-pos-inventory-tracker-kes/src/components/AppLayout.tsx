import { useEffect, ReactNode, useState } from 'react';
import { Link, useLocation } from '@tanstack/react-router';
import { useAuth, logout } from 'zitejs/auth';
import { syncToGoogleSheets } from '../functions/syncToGoogleSheets.functions';
import { LogOut, PanelLeftClose, PanelLeftOpen, ChevronsUpDown, Check, Sun, Moon, Loader2 } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { Button } from '@project/components/ui/button';
import { Avatar, AvatarFallback } from '@project/components/ui/avatar';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@project/components/ui/sheet';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel
} from '@project/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { useConfirm } from './DialogKit';
import {
  AddressesIcon, ArchiveIcon, CustomersIcon, DashboardIcon, ExpensesIcon, IncomeIcon, InventoryIcon, MoreIcon, PosIcon, ReportsIcon,
  SettingsIcon, SuppliersIcon, TutorialIcon, type BarIcon,
} from './BarIcons';
import { usePermissions } from '../hooks/usePermissions';
import { useBranch } from '../hooks/useBranch';
import { useTheme } from '../hooks/useTheme';
import { BRAND_BADGE, BRAND_WORDMARK } from '../lib/brand';

// `area` links each menu item to the permission matrix on the Users page.
// No `area` = open to everyone. Tutorial stays last.
// `alt` is an extra area that also shows the item. `tone` colours the item. `main` puts it in the phone's bottom bar.
type NavItem = { to: string; icon: BarIcon; label: string; area?: string; alt?: string; tone: string; main?: boolean };
const navGroups: { title: string; items: NavItem[] }[] = [
  { title: 'Overview', items: [
    { to: '/', icon: DashboardIcon, label: 'Dashboard', area: 'reports', tone: 'gold', main: true },
    { to: '/pos', icon: PosIcon, label: 'POS', area: 'pos', tone: 'blue', main: true },
  ] },
  { title: 'Money', items: [
    { to: '/income', icon: IncomeIcon, label: 'Income', area: 'income', tone: 'green', main: true },
    { to: '/expenses', icon: ExpensesIcon, label: 'Expenses', area: 'expenses', alt: 'purchases', tone: 'pink' },
    { to: '/reports', icon: ReportsIcon, label: 'Reports', area: 'dailyReports', tone: 'blue' },
  ] },
  { title: 'Stock & people', items: [
    { to: '/inventory', icon: InventoryIcon, label: 'Inventory', area: 'inventory', tone: 'blue', main: true },
    { to: '/customers', icon: CustomersIcon, label: 'Customers', area: 'customers', tone: 'gold' },
    { to: '/suppliers', icon: SuppliersIcon, label: 'Suppliers', area: 'suppliers', tone: 'pink' },
    { to: '/addresses', icon: AddressesIcon, label: 'Addresses', area: 'addresses', tone: 'green' },
  ] },
  { title: 'Admin', items: [
    { to: '/settings', icon: SettingsIcon, label: 'Settings', area: 'settings', tone: 'gold' },
  ] },
  { title: 'Help', items: [
    { to: '/tutorial', icon: TutorialIcon, label: 'Tutorial', tone: 'gold' },
  ] },
];

const allItems = navGroups.flatMap(g => g.items);
const toneFor = (path: string) => allItems.find(i => i.to === '/' + (path.split('/')[1] || ''))?.tone || 'gold';

export default function AppLayout({ children, landing }: { children: ReactNode; landing?: boolean }) {
  const { user } = useAuth();
  const { can, roleName } = usePermissions();
  const { branches, currentBranch, setCurrentBranchId } = useBranch();
  const [collapsed, setCollapsed] = useState(() => typeof localStorage !== 'undefined' && localStorage.getItem('uptown-sidebar') === 'collapsed');
  const togglePanel = () => { localStorage.setItem('uptown-sidebar', collapsed ? 'open' : 'collapsed'); setCollapsed(!collapsed); };
  const [more, setMore] = useState(false);
  useEffect(() => { document.documentElement.classList.toggle('zite-badge', !!(window as { __ziteBranding?: boolean }).__ziteBranding); }, []);
  const [archiving, setArchiving] = useState(false);
  const { theme, toggle } = useTheme();
  const location = useLocation();

  const visible = (item: { area?: string; alt?: string }) => !item.area || can(item.area, 'view') || (!!item.alt && can(item.alt, 'view'));
  const groups = navGroups.map(g => ({ ...g, items: g.items.filter(visible) })).filter(g => g.items.length);
  // Open sidebar: the wide logo. Closed sidebar: the square badge. Both sit straight on the dark menu: the logos have white lettering.
  const outletLogo = currentBranch?.logoUrl || BRAND_WORDMARK;
  const outletBadge = currentBranch?.badgeUrl || currentBranch?.logoUrl || BRAND_BADGE;
  const outletName = currentBranch?.branchName || 'Uptown Drinks O\u2019Clock';
  const canArchive = can('archive', 'view');
  const initial = (user?.firstName?.[0] || user?.email?.[0] || 'U').toUpperCase();

  const items = allItems.filter(visible);
  const mainItems = items.filter(i => i.main), restItems = items.filter(i => !i.main && i.area);
  const isOn = (to: string) => (to === '/' ? location.pathname === '/' : location.pathname.startsWith(to));
  const tab = 'relative flex h-14 flex-1 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium leading-none transition';
  const tabOn = 'font-bold text-primary', tabOff = 'text-muted-foreground';
  const moreTile = 'flex flex-col items-center gap-2 rounded-2xl border bg-card p-3 text-center text-xs font-semibold';

  const confirm = useConfirm();
  const handleArchive = async () => {
    if (archiving) return;
    if (!(await confirm({
      title: 'Archive to Google Sheets now?',
      description: 'All data is copied to the archive sheet. Nothing is removed from the app unless the database is at least 90% full; only then are sales, purchases, expenses and income older than 3 months removed.',
      confirmLabel: 'Archive now',
    }))) return;
    setArchiving(true);
    try {
      const res = await syncToGoogleSheets({ data: {} });
      toast.success(res.message, { duration: 10000 });
    } catch (e: any) {
      toast.error(e.message || 'Archive failed');
    } finally {
      setArchiving(false);
    }
  };

  const outletMenu = (
    <DropdownMenuContent align="start" className="w-64">
      <DropdownMenuLabel>Outlets</DropdownMenuLabel>
      <DropdownMenuSeparator />
      {branches.map(b => (
        <DropdownMenuItem key={b.id} onClick={() => setCurrentBranchId(b.id)} className="gap-2">
          <img src={b.badgeUrl || b.logoUrl || BRAND_BADGE} alt={b.branchName} className="w-6 h-6 rounded-md bg-white object-contain shrink-0" />
          <span className="flex-1 truncate">{b.branchName}</span>
          {b.id === currentBranch?.id && <Check className="w-3.5 h-3.5 text-primary shrink-0" />}
        </DropdownMenuItem>
      ))}
      {can('settings', 'view') && (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link to="/settings" className="gap-2">
              <SettingsIcon className="w-5 h-5" /> Manage Outlets
            </Link>
          </DropdownMenuItem>
        </>
      )}
    </DropdownMenuContent>
  );

  return (
    <div className="h-dvh overflow-hidden flex flex-col lg:flex-row">
      {/* Phones and tablets: outlet logo on top */}
      <header className="side-cellar flex shrink-0 items-center gap-2 px-3 py-2 shadow-md lg:hidden">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-1.5" title={branches.length > 1 ? `${outletName}: switch outlet` : outletName}>
              <img src={outletLogo} alt={outletName} className="h-12 max-w-[11rem] object-contain" />
              <ChevronsUpDown className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          {outletMenu}
        </DropdownMenu>
        <span className="flex-1" />
        {archiving && <Loader2 className="h-6 w-6 animate-spin" aria-label="Archiving" />}
        <button onClick={toggle} className="flex h-10 w-10 items-center justify-center rounded-xl" aria-label="Toggle light / dark mode">{theme === 'dark' ? <Sun className="h-6 w-6" /> : <Moon className="h-6 w-6" />}</button>
      </header>

      {/* Larger screens: floating cellar sidebar */}
      <aside
        className={cn(
          'side-cellar m-3 mr-0 hidden flex-col rounded-2xl shadow-[0_20px_50px_-30px_hsl(344_60%_20%)] transition-[width] duration-300 lg:flex',
          collapsed ? 'w-[4.25rem]' : 'w-64'
        )}
      >
        {/* Outlet switcher */}
        <div className={collapsed ? 'px-1.5 py-3' : 'p-3'}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className={cn('group flex w-full items-center gap-1.5 rounded-xl transition-colors hover:bg-muted/70', collapsed ? 'justify-center p-0' : 'p-0 pr-1')} title={branches.length > 1 ? `${outletName}: switch outlet` : outletName}>
                <div className={cn('min-w-0 flex-1', collapsed && 'p-0.5')}>
                  <img src={collapsed ? outletBadge : outletLogo} alt={outletName} className={cn('w-full object-contain', collapsed ? 'h-12 rounded-xl' : 'panel-logo h-28')} />
                </div>
                {!collapsed && <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-foreground" />}
              </button>
            </DropdownMenuTrigger>
            {outletMenu}
          </DropdownMenu>
        </div>

        {/* Open: icons and names. Collapsed: icons only. */}
        <div className="px-3 pb-3">
        <button onClick={togglePanel} aria-expanded={!collapsed} aria-label={collapsed ? 'Open the menu' : 'Collapse the menu'} title={collapsed ? 'Open the menu: icons and names' : 'Collapse the menu: icons only'} data-tour="panel"
          className={cn('flex h-9 w-full items-center gap-3 rounded-xl border border-border text-xs font-semibold transition hover:bg-muted', collapsed ? 'justify-center' : 'px-3')}>
          {collapsed ? <PanelLeftOpen className="h-5 w-5 shrink-0" /> : <PanelLeftClose className="h-5 w-5 shrink-0" />}{!collapsed && 'Collapse menu'}
        </button>
        </div>

        {/* Navigation */}
        <nav className="panel-nav flex-1 overflow-y-auto px-3 pb-3 space-y-3">
          {groups.map(g => (
            <div key={g.title} className="space-y-1">
              {!collapsed
                ? <p className="px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground/80">{g.title}</p>
                : <div className="mx-auto h-px w-6 bg-border" />}
              {g.items.map(item => (
                <Link
                  key={item.to}
                  to={item.to as '/'}
                  activeOptions={{ exact: item.to === '/' }}
                  data-tone="gold"
                  title={item.label}
                  className={cn('nav-item', collapsed && 'justify-center px-0')}
                  activeProps={{ className: 'is-active' }}
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        {/* Archive */}
        {canArchive && (
          <div className="px-3 pb-2">
            <button
              onClick={handleArchive}
              disabled={archiving}
              className={cn('flex w-full items-center gap-3 rounded-xl bg-muted py-2.5 text-sm font-semibold transition hover:brightness-125 disabled:opacity-60', collapsed ? 'justify-center' : 'px-3')}
              title="Copy all data to your Google Sheet. Old records are removed only when the database is almost full."
            >
              {archiving ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArchiveIcon className="h-5 w-5 shrink-0" />}
              {!collapsed && (archiving ? 'Archiving...' : 'Archive Now')}
            </button>
          </div>
        )}

        {/* Profile + controls */}
        <div className={cn('m-3 mt-1 rounded-xl border border-border/60 bg-background/40 p-2 flex gap-1', collapsed ? 'flex-col items-center' : 'items-center')}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className={cn('flex items-center gap-2 min-w-0 rounded-lg p-1 hover:bg-muted/70 transition-colors', !collapsed && 'flex-1')}>
                <Avatar className="w-8 h-8 ring-2 ring-primary/30">
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">{initial}</AvatarFallback>
                </Avatar>
                {!collapsed && (
                  <span className="text-left min-w-0">
                    <span className="block text-xs font-semibold text-foreground truncate">{user?.firstName || user?.email}</span>
                    <span className="block text-[10px] text-primary truncate">{roleName || user?.email}</span>
                  </span>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" side="top" className="w-56">
              <DropdownMenuLabel className="truncate">{user?.email}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => logout()} className="text-destructive">
                <LogOut className="w-4 h-4 mr-2" /> Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" size="icon" onClick={toggle} className="h-8 w-8 shrink-0 hover:bg-muted hover:text-foreground" title="Toggle light / dark mode">
            {theme === 'dark' ? <Sun /> : <Moon />}
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <main data-tone={toneFor(location.pathname)} className="flex-1 min-w-0 min-h-0 overflow-y-auto">
        <div key={location.pathname} className={cn('animate-rise min-h-full', landing && 'landing')}>{children}</div>
      </main>

      {/* Phones and tablets: named icons at the bottom, everything else under More */}
      <nav className="relative z-30 flex shrink-0 gap-1 border-t bg-card px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] shadow-[0_-6px_20px_rgb(60_10_30/0.18)] lg:hidden" aria-label="Main">
        {mainItems.map(item => (
          <Link key={item.to} to={item.to as '/'} aria-label={item.label} title={item.label} className={cn(tab, isOn(item.to) ? tabOn : tabOff)}><item.icon className="h-6 w-6" />{item.label}</Link>
        ))}
        <button onClick={() => setMore(true)} aria-label="More" title="More" className={cn(tab, restItems.some(i => isOn(i.to)) || isOn('/tutorial') ? tabOn : tabOff)}><MoreIcon className="h-6 w-6" />More</button>
      </nav>
      <Sheet open={more} onOpenChange={setMore}>
        <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-3xl">
          <SheetHeader><SheetTitle className="truncate">{user?.firstName || 'More'}</SheetTitle><SheetDescription className="truncate">{roleName || user?.email}</SheetDescription></SheetHeader>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {restItems.map(item => (
              <Link key={item.to} to={item.to as '/'} onClick={() => setMore(false)} className={cn(moreTile, isOn(item.to) && 'ring-2 ring-primary')}><item.icon className="h-6 w-6 text-primary" />{item.label}</Link>
            ))}
            {canArchive && <button className={moreTile} disabled={archiving} onClick={() => { setMore(false); handleArchive(); }}><ArchiveIcon className="h-6 w-6 text-primary" />Archive Now</button>}
            <button className={cn(moreTile, 'text-destructive')} onClick={() => logout()}><LogOut className="h-6 w-6" />Sign Out</button>
            <Link to={'/tutorial' as '/'} onClick={() => setMore(false)} className={cn(moreTile, isOn('/tutorial') && 'ring-2 ring-primary')}><TutorialIcon className="h-6 w-6 text-primary" />Tutorial</Link>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
