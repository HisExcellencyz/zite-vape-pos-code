import { DashboardIcon, InventoryIcon, MoneyIcon, PosIcon, SettingsIcon, TutorialIcon, type AppIcon } from '../components/AppIcons';

/** One tab of a page. `areas` = the role areas that open it (any one is enough); none = open to everyone. */
export type Tab = { to: string; label: string; areas: string[] };
export type Page = { label: string; icon: AppIcon; section: string; main?: boolean; tabs: Tab[] };

/** The menu, with the same names as the Uptown app wherever both have the screen. Related screens are tabs of one page. main = in the phone's bottom bar; the rest are under More. Tutorial stays last. */
export const PAGES: Page[] = [
  { label: 'Dashboard', icon: DashboardIcon, section: 'Overview', main: true, tabs: [
    { to: '/', label: 'Overview', areas: ['dashboard'] },
    { to: '/reports', label: 'Reports', areas: ['reports'] },
  ] },
  { label: 'POS', icon: PosIcon, section: 'Overview', main: true, tabs: [{ to: '/pos', label: 'POS', areas: ['pos'] }] },
  { label: 'Money', icon: MoneyIcon, section: 'Business', main: true, tabs: [
    { to: '/daily', label: 'Daily Record', areas: ['daily'] },
    { to: '/sales', label: 'Income', areas: ['sales'] },
    { to: '/customers', label: 'Customers', areas: ['customers'] },
  ] },
  { label: 'Inventory', icon: InventoryIcon, section: 'Business', main: true, tabs: [
    { to: '/inventory', label: 'Products', areas: ['inventory'] },
    { to: '/purchases', label: 'Purchase Orders', areas: ['purchases'] },
    { to: '/stock-take', label: 'Stock Check', areas: ['stocktake'] },
    { to: '/spoilage', label: 'Spoilage', areas: ['spoilage'] },
  ] },

  { label: 'Settings', icon: SettingsIcon, section: 'Admin & help', tabs: [{ to: '/settings', label: 'Settings', areas: ['settings', 'users'] }] },
  { label: 'Tutorial', icon: TutorialIcon, section: 'Admin & help', tabs: [{ to: '/tutorial', label: 'Tutorial', areas: [] }] },
];

export const isTab = (path: string, to: string) => (to === '/' ? path === '/' : path === to || path.startsWith(to + '/'));
export const canOpen = (t: Tab, can: (area: string) => boolean) => !t.areas.length || t.areas.some((a) => can(a));
/** The pages this person can open, each with only the tabs they can open. */
export const pagesFor = (can: (area: string) => boolean) => PAGES.map((p) => ({ ...p, tabs: p.tabs.filter((t) => canOpen(t, can)) })).filter((p) => p.tabs.length);
