import { AddressesIcon, CustomersIcon, DashboardIcon, FinancesIcon, IncomeIcon, InventoryIcon, OrdersIcon, PosIcon, ReceiptIcon, SettingsIcon, SuppliersIcon, TutorialIcon, type BarIcon } from '../components/BarIcons';

/** One tab of a page. `areas` = the role areas that open it (any one is enough); none = open to everyone. `tone` colours the screen. */
export type Tab = { to: string; label: string; areas: string[]; tone: string; icon?: BarIcon };
export type Page = { label: string; icon: BarIcon; section: string; main?: boolean; split?: boolean; tabs: Tab[] };

/** The menu. Related screens are tabs of one page. */
/** split = a section of the side panel: each of its tabs has its own line there. main = in the phone's bottom bar; the rest are under More. Tutorial stays last. */
export const PAGES: Page[] = [
  { label: 'Dashboard', icon: DashboardIcon, section: 'Overview', main: true, tabs: [
    { to: '/', label: 'Overview', areas: ['reports'], tone: 'gold' },
    { to: '/reports', label: 'Reports', areas: ['dailyReports'], tone: 'blue' },
  ] },
  { label: 'POS', icon: PosIcon, section: 'Overview', main: true, tabs: [{ to: '/pos', label: 'POS', areas: ['pos'], tone: 'blue' }] },
  { label: 'Inventory', icon: InventoryIcon, section: 'Overview', main: true, tabs: [
    { to: '/inventory', label: 'Products', areas: ['inventory'], tone: 'blue' },
    { to: '/categories', label: 'Categories', areas: ['categories'], tone: 'gold' },
    { to: '/storages', label: 'Storages', areas: ['inventory'], tone: 'gold' },
  ] },
  { label: 'Finances', icon: FinancesIcon, section: 'Finances', main: true, split: true, tabs: [
    { to: '/income', label: 'Income', areas: ['income'], tone: 'green', icon: IncomeIcon },
    { to: '/expenses', label: 'Expenses', areas: ['expenses', 'purchases'], tone: 'pink', icon: ReceiptIcon },
    { to: '/purchase-orders', label: 'Purchase Orders', areas: ['purchaseOrders'], tone: 'gold', icon: OrdersIcon },
  ] },
  { label: 'People', icon: CustomersIcon, section: 'People', split: true, tabs: [
    { to: '/customers', label: 'Customers', areas: ['customers'], tone: 'gold', icon: CustomersIcon },
    { to: '/suppliers', label: 'Suppliers', areas: ['suppliers'], tone: 'pink', icon: SuppliersIcon },
    { to: '/addresses', label: 'Addresses', areas: ['addresses'], tone: 'green', icon: AddressesIcon },
  ] },
  { label: 'Settings', icon: SettingsIcon, section: 'Admin & help', tabs: [
    { to: '/settings', label: 'Outlets & Delivery', areas: ['settings'], tone: 'gold' },
    { to: '/users', label: 'Users & Roles', areas: ['users'], tone: 'gold' },
  ] },
  { label: 'Tutorial', icon: TutorialIcon, section: 'Admin & help', tabs: [{ to: '/tutorial', label: 'Tutorial', areas: [], tone: 'gold' }] },
];

/** One line of the side panel: a page, or one tab of a split page. `page` gives it its colour. */
export const menuItems = (p: Page) => (p.split
  ? p.tabs.map((t) => ({ label: t.label, icon: t.icon ?? p.icon, page: p.label, tabs: [t] }))
  : [{ label: p.label, icon: p.icon, page: p.label, tabs: p.tabs }]);

type Can = (area: string, action: string) => boolean;
export const isTab = (path: string, to: string) => (to === '/' ? path === '/' : path === to || path.startsWith(to + '/'));
export const canOpen = (areas: string[], can: Can) => !areas.length || areas.some((a) => can(a, 'view'));
/** The pages this person can open, each with only the tabs they can open. */
export const pagesFor = (can: Can) => PAGES.map((p) => ({ ...p, tabs: p.tabs.filter((t) => canOpen(t.areas, can)) })).filter((p) => p.tabs.length);
