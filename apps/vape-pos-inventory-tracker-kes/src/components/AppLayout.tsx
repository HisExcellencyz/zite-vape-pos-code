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
import { ArchiveIcon, MoreIcon, SettingsIcon, TutorialIcon } from './BarIcons';
import { FrozenStrip, PageBar, PageFrame, PhoneTitle } from './PageFrame';
import { isTab, menuItems, PAGES, pagesFor } from '../lib/pages';
import { usePermissions } from '../hooks/usePermissions';
import { useBranch } from '../hooks/useBranch';
import { useTheme } from '../hooks/useTheme';
import { BRAND_BADGE, BRAND_WORDMARK, smallLogo } from '../lib/brand';
import { usePanel } from '../hooks/usePanel';

const toneFor = (path: string) => PAGES.flatMap((p) => p.tabs).find((t) => isTab(path, t.to))?.tone || 'gold';

export default function AppLayout({ children, landing }: { children: ReactNode; landing?: boolean }) {
  const { user } = useAuth();
  const { can, roleName } = usePermissions();
  const { branches, currentBranch, setCurrentBranchId } = useBranch();
  const { collapsed, toggle: togglePanel } = usePanel('uptown-sidebar');
  const [more, setMore] = useState(false);
  useEffect(() => { document.documentElement.classList.toggle('zite-badge', !!(window as { __ziteBranding?: boolean }).__ziteBranding); }, []);
  const [archiving, setArchiving] = useState(false);
  const { theme, toggle } = useTheme();
  const location = useLocation();

  const path = location.pathname;
  const items = pagesFor(can);
  const sections = [...new Set(items.map(p => p.section))];
  const isOn = (p: Pick<typeof items[number], 'tabs'>) => p.tabs.some(t => isTab(path, t.to));
  const page = items.find(isOn);
  // Open sidebar: the wide logo. Closed sidebar: the square badge. Logos always sit on black: they have white lettering.
  const outletLogo = smallLogo(currentBranch?.logoUrl) || BRAND_WORDMARK;
  const outletBadge = smallLogo(currentBranch?.badgeUrl || currentBranch?.logoUrl) || BRAND_BADGE;
  const outletName = currentBranch?.branchName || 'Uptown Drinks O\u2019Clock';
  const canArchive = can('archive', 'view');
  const initial = (user?.firstName?.[0] || user?.email?.[0] || 'U').toUpperCase();

  const mainItems = items.filter(p => p.main), restItems = items.filter(p => !p.main && p.tabs[0].areas.length).flatMap(menuItems);
  const onTutorial = isTab(path, '/tutorial');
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
          <img src={smallLogo(b.badgeUrl || b.logoUrl) || BRAND_BADGE} alt={b.branchName} className="w-7 h-7 rounded-md bg-black p-0.5 object-contain shrink-0" />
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
    <PageFrame>
    <div className="h-dvh overflow-hidden comp-row flex flex-col lg:flex-row">
      {/* Phones and tablets: outlet logo on top */}
      <header className="side-cellar page-bar flex shrink-0 items-center gap-2 px-3 py-2 phone-only">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex shrink-0 items-center gap-1" title={branches.length > 1 ? `${outletName}: switch outlet` : outletName}>
              <span className="rounded-xl bg-black px-2 py-1 shadow-md"><img src={outletLogo} alt={outletName} className="h-10 max-w-[7rem] object-contain" /></span>
              <ChevronsUpDown className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          {outletMenu}
        </DropdownMenu>
        <PhoneTitle label={page?.label ?? ''} tab={page && (page.split || page.tabs.length > 1) ? page.tabs.find(t => isTab(path, t.to))?.label : undefined} />
        {archiving && <Loader2 className="h-6 w-6 animate-spin" aria-label="Archiving" />}
        <button onClick={toggle} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" aria-label="Toggle light / dark mode">{theme === 'dark' ? <Sun className="h-6 w-6" /> : <Moon className="h-6 w-6" />}</button>
      </header>

      {/* Larger screens: floating cellar sidebar */}
      <aside
        className={cn(
          'side-cellar comp-only m-3 mr-0 hidden flex-col rounded-2xl shadow-[0_20px_50px_-30px_hsl(344_60%_20%)] transition-[width] duration-300',
          collapsed ? 'w-[4.25rem]' : 'w-64'
        )}
      >
        {/* Outlet switcher */}
        <div className={collapsed ? 'px-1.5 py-2' : 'p-3'}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className={cn('group flex w-full items-center gap-1.5 rounded-xl transition-colors hover:bg-muted/70', collapsed ? 'justify-center p-0' : 'p-0 pr-1')} title={branches.length > 1 ? `${outletName}: switch outlet` : outletName}>
                <div className={cn('min-w-0 flex-1 rounded-2xl bg-black shadow-md', collapsed ? 'p-1' : 'p-1.5')}>
                  <img src={collapsed ? outletBadge : outletLogo} alt={outletName} className={cn('w-full object-contain', collapsed ? 'h-12 rounded-xl' : 'panel-logo h-28')} />
                </div>
                {!collapsed && <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-foreground" />}
              </button>
            </DropdownMenuTrigger>
            {outletMenu}
          </DropdownMenu>
        </div>

        {/* Navigation */}
        <nav className="panel-nav flex-1 overflow-y-auto px-3 pb-1 space-y-3" aria-label="Menu">
          {sections.map(name => (
            <div key={name} className="space-y-1">
              {!collapsed
                ? <p className="px-3 text-[10px] font-bold text-muted-foreground/80">{name}</p>
                : <div className="mx-auto h-px w-6 bg-border" />}
              {items.filter(p => p.section === name).flatMap(menuItems).map(item => (
                <Link
                  key={item.label}
                  to={item.tabs[0].to as '/'}
                  aria-current={isOn(item) ? 'page' : undefined}
                  data-page={item.page.toLowerCase()}
                  title={item.label}
                  className={cn('nav-item menu-link', collapsed && 'justify-center px-0')}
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
        <div className={cn('m-3 mt-2 rounded-xl border border-border/60 bg-background/40 p-2 flex', collapsed ? 'flex-col items-center gap-2' : 'items-center gap-1')}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className={cn('flex items-center gap-2 min-w-0 rounded-lg p-1 hover:bg-muted/70 transition-colors', !collapsed && 'flex-1')}>
                <Avatar className="w-8 h-8 ring-2 ring-primary/30">
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">{initial}</AvatarFallback>
                </Avatar>
                {!collapsed && (
                  <span className="text-left min-w-0">
                    <span className="block text-xs font-semibold text-foreground truncate">{user?.firstName || user?.email}</span>
                    <span className="block text-[10px] text-foreground truncate">{roleName || user?.email}</span>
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
            {theme === 'dark' ? <Sun className="!h-5 !w-5" /> : <Moon className="!h-5 !w-5" />}
          </Button>
          {/* Open: icons and names. Collapsed: icons only. The right-most button when open, the lowest when collapsed. */}
          <button onClick={togglePanel} aria-expanded={!collapsed} aria-label={collapsed ? 'Open the menu' : 'Collapse the menu'} title={collapsed ? 'Open the menu: icons and names' : 'Collapse the menu: icons only'} data-tour="panel"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition hover:bg-muted hover:text-foreground">
            {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {/* Frozen: the page scrolls under it. */}
        {page && <PageBar page={page} path={path} />}
        <FrozenStrip />
        <main data-tone={toneFor(path)} className="flex-1 min-w-0 min-h-0 overflow-y-auto">
          <div key={path} className={cn('animate-rise min-h-full', path === '/pos' && 'lg:h-full', landing && 'landing')}>{children}</div>
        </main>
      </div>

      {/* Phones and tablets: named icons at the bottom, everything else under More */}
      <nav className="relative z-30 flex shrink-0 gap-1 border-t bg-card px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] shadow-[0_-6px_20px_rgb(60_10_30/0.18)] phone-only" aria-label="Main">
        {mainItems.map(item => (
          <Link key={item.label} to={item.tabs[0].to as '/'} aria-label={item.label} title={item.label} data-page={item.label.toLowerCase()} aria-current={isOn(item) ? 'page' : undefined} className={cn(tab, 'bar-link', isOn(item) && 'font-bold')}><item.icon className="h-6 w-6" />{item.label}</Link>
        ))}
        <button onClick={() => setMore(true)} aria-label="More" title="More" className={cn(tab, restItems.some(isOn) || onTutorial ? tabOn : tabOff)}><MoreIcon className="h-6 w-6" />More</button>
      </nav>
      <Sheet open={more} onOpenChange={setMore}>
        <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-3xl">
          <SheetHeader><SheetTitle className="truncate">{user?.firstName || 'More'}</SheetTitle><SheetDescription className="truncate">{roleName || user?.email}</SheetDescription></SheetHeader>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {restItems.map(item => (
              <Link key={item.label} to={item.tabs[0].to as '/'} data-page={item.page.toLowerCase()} onClick={() => setMore(false)} className={cn(moreTile, isOn(item) && 'ring-2 ring-primary')}><item.icon className="h-6 w-6 text-primary" />{item.label}</Link>
            ))}
            {canArchive && <button className={moreTile} disabled={archiving} onClick={() => { setMore(false); handleArchive(); }}><ArchiveIcon className="h-6 w-6 text-primary" />Archive Now</button>}
            <button className={cn(moreTile, 'text-destructive')} onClick={() => logout()}><LogOut className="h-6 w-6" />Sign Out</button>
            <Link to={'/tutorial' as '/'} onClick={() => setMore(false)} className={cn(moreTile, onTutorial && 'ring-2 ring-primary')}><TutorialIcon className="h-6 w-6 text-primary" />Tutorial</Link>
          </div>
        </SheetContent>
      </Sheet>
    </div>
    </PageFrame>
  );
}
