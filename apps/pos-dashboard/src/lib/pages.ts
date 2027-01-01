import { CustomersIcon, DailyIcon, DashboardIcon, ExpensesIcon, InventoryIcon, MoneyIcon, PosIcon, RevenueIcon, SettingsIcon, SuppliersIcon, TutorialIcon, type AppIcon } from '../components/AppIcons';

/** One tab of a page. `areas` = the role areas that open it (any one is enough); none = open to everyone. */
export type Tab = { to: string; label: string; areas: string[]; icon?: AppIcon };
export type Page = { label: string; icon: AppIcon; section: string; main?: boolean; split?: boolean; tabs: Tab[] };

/** The menu, with the same names as the Uptown app wherever both have the screen. Related screens are tabs of one page. */
/** split = a section of the side panel: each of its tabs has its own line there. main = in the phone's bottom bar; the rest are under More. Tutorial stays last. */
export const PAGES: Page[] = [
  { label: 'Dashboard', icon: DashboardIcon, section: 'Overview', main: true, tabs: [
    { to: '/', label: 'Overview', areas: ['dashboard'] },
    { to: '/reports', label: 'Reports', areas: ['reports'] },
  ] },
  { label: 'POS', icon: PosIcon, section: 'Overview', main: true, tabs: [{ to: '/pos', label: 'POS', areas: ['pos'] }] },
  { label: 'Inventory', icon: InventoryIcon, section: 'Overview', main: true, tabs: [
    { to: '/inventory', label: 'Products', areas: ['inventory'] },
    { to: '/purchases', label: 'Purchase Orders', areas: ['purchases'] },
    { to: '/stock-take', label: 'Stock Check', areas: ['stocktake'] },
    { to: '/spoilage', label: 'Spoilage', areas: ['spoilage'] },
  ] },
  { label: 'Finances', icon: MoneyIcon, section: 'Finances', main: true, split: true, tabs: [
    { to: '/sales', label: 'Income', areas: ['sales'], icon: RevenueIcon },
    { to: '/expenses', label: 'Expenses', areas: ['daily'], icon: ExpensesIcon },
    { to: '/daily', label: 'Daily Record', areas: ['daily'], icon: DailyIcon },
  ] },
  { label: 'People', icon: CustomersIcon, section: 'People', split: true, tabs: [
    { to: '/customers', label: 'Customers', areas: ['customers'], icon: CustomersIcon },
    { to: '/suppliers', label: 'Suppliers', areas: ['suppliers'], icon: SuppliersIcon },
  ] },
  { label: 'Settings', icon: SettingsIcon, section: 'Admin & help', tabs: [{ to: '/settings', label: 'Settings', areas: ['settings', 'users'] }] },
  { label: 'Tutorial', icon: TutorialIcon, section: 'Admin & help', tabs: [{ to: '/tutorial', label: 'Tutorial', areas: [] }] },
];

/** One line of the side panel: a page, or one tab of a split page. `page` gives it its colour. */
export const menuItems = (p: Page) => (p.split
  ? p.tabs.map((t) => ({ label: t.label, icon: t.icon ?? p.icon, page: p.label, tabs: [t] }))
  : [{ label: p.label, icon: p.icon, page: p.label, tabs: p.tabs }]);

export const isTab = (path: string, to: string) => (to === '/' ? path === '/' : path === to || path.startsWith(to + '/'));
export const canOpen = (t: Tab, can: (area: string) => boolean) => !t.areas.length || t.areas.some((a) => can(a));
/** The pages this person can open, each with only the tabs they can open. */
export const pagesFor = (can: (area: string) => boolean) => PAGES.map((p) => ({ ...p, tabs: p.tabs.filter((t) => canOpen(t, can)) })).filter((p) => p.tabs.length);
