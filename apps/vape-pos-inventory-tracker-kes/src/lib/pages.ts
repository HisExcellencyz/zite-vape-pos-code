import { CustomersIcon, DashboardIcon, ExpensesIcon, InventoryIcon, PosIcon, SettingsIcon, TutorialIcon, type BarIcon } from '../components/BarIcons';

/** One tab of a page. `areas` = the role areas that open it (any one is enough); none = open to everyone. `tone` colours the screen. */
export type Tab = { to: string; label: string; areas: string[]; tone: string };
export type Page = { label: string; icon: BarIcon; section: string; main?: boolean; tabs: Tab[] };

/** The menu. Related screens are tabs of one page. main = in the phone's bottom bar; the rest are under More. Tutorial stays last. */
export const PAGES: Page[] = [
  { label: 'Dashboard', icon: DashboardIcon, section: 'Overview', main: true, tabs: [
    { to: '/', label: 'Overview', areas: ['reports'], tone: 'gold' },
    { to: '/reports', label: 'Reports', areas: ['dailyReports'], tone: 'blue' },
  ] },
  { label: 'POS', icon: PosIcon, section: 'Overview', main: true, tabs: [{ to: '/pos', label: 'POS', areas: ['pos'], tone: 'blue' }] },
  { label: 'Money', icon: ExpensesIcon, section: 'Business', main: true, tabs: [
    { to: '/income', label: 'Income', areas: ['income'], tone: 'green' },
    { to: '/expenses', label: 'Expenses', areas: ['expenses', 'purchases'], tone: 'pink' },
    { to: '/purchase-orders', label: 'Purchase Orders', areas: ['purchaseOrders'], tone: 'gold' },
  ] },
  { label: 'Inventory', icon: InventoryIcon, section: 'Business', main: true, tabs: [
    { to: '/inventory', label: 'Products', areas: ['inventory'], tone: 'blue' },
    { to: '/categories', label: 'Categories', areas: ['categories'], tone: 'gold' },
    { to: '/storages', label: 'Storages', areas: ['inventory'], tone: 'gold' },
  ] },
  { label: 'People', icon: CustomersIcon, section: 'Business', tabs: [
    { to: '/customers', label: 'Customers', areas: ['customers'], tone: 'gold' },
    { to: '/suppliers', label: 'Suppliers', areas: ['suppliers'], tone: 'pink' },
    { to: '/addresses', label: 'Addresses', areas: ['addresses'], tone: 'green' },
  ] },
  { label: 'Settings', icon: SettingsIcon, section: 'Admin & help', tabs: [
    { to: '/settings', label: 'Outlets & Delivery', areas: ['settings'], tone: 'gold' },
    { to: '/users', label: 'Users & Roles', areas: ['users'], tone: 'gold' },
  ] },
  { label: 'Tutorial', icon: TutorialIcon, section: 'Admin & help', tabs: [{ to: '/tutorial', label: 'Tutorial', areas: [], tone: 'gold' }] },
];

type Can = (area: string, action: string) => boolean;
export const isTab = (path: string, to: string) => (to === '/' ? path === '/' : path === to || path.startsWith(to + '/'));
export const canOpen = (areas: string[], can: Can) => !areas.length || areas.some((a) => can(a, 'view'));
/** The pages this person can open, each with only the tabs they can open. */
export const pagesFor = (can: Can) => PAGES.map((p) => ({ ...p, tabs: p.tabs.filter((t) => canOpen(t.areas, can)) })).filter((p) => p.tabs.length);
