// Shared (browser + server) shape of the Fruit POS settings, roles and permission areas.

export const AREAS = ['dashboard', 'pos', 'inventory', 'purchases', 'stocktake', 'customers', 'suppliers', 'sales', 'daily', 'spoilage', 'deliveries', 'reports', 'settings', 'users', 'archive'] as const;
export const ACTIONS = ['view', 'create', 'edit', 'delete', 'export'] as const;
export type Area = typeof AREAS[number];
export type Action = typeof ACTIONS[number];
export type PermMatrix = Record<string, Record<string, boolean>>;

export const AREA_LABELS: Record<Area, string> = {
  dashboard: 'Overview',
  pos: 'Selling',
  inventory: 'Products (units, stock, batches)',
  purchases: 'Purchase Orders (create = buy, edit = confirm arrivals, receive items and change costs)',
  stocktake: 'Stock Check (create = count and update stock, view = variance reports)',
  customers: 'Customers (incl. debts)',
  suppliers: 'Suppliers (create = add suppliers and bills, edit = record payments, delete = undo payments)',
  sales: 'Income (sales history)',
  daily: 'Expenses and Daily Record (collection, expenses, debts)',
  spoilage: 'Spoilage',
  deliveries: 'Deliveries (riders, fees, commissions on sales)',
  reports: 'Reports (daily PDF downloads)',
  settings: 'Delivery (riders, fees) & Database',
  users: 'Users & Roles',
  archive: 'Archive to Google Sheets',
};

/** The roles table, grouped like the menu: each page with the areas behind its tabs. Every area is listed once. */
export const AREA_GROUPS: { page: string; areas: Area[] }[] = [
  { page: 'Dashboard', areas: ['dashboard', 'reports'] },
  { page: 'POS', areas: ['pos', 'deliveries'] },
  { page: 'Inventory', areas: ['inventory', 'purchases', 'stocktake', 'spoilage'] },
  { page: 'Finances', areas: ['sales', 'daily'] },
  { page: 'People', areas: ['customers', 'suppliers'] },
  { page: 'Settings', areas: ['settings', 'users', 'archive'] },
];

export type Rider = { id: string; name: string; phone?: string };
export type FruitRole = { id: string; name: string; perms: PermMatrix };
export type FruitConfig = {
  deliveryFee: number;
  /** Default rider charge for 3PL riders. Own riders default to 0. */
  riderCharge3pl: number;
  riderChargeOwn: number;
  /** Commission (% of the sale) applied by default on delivery orders. */
  commissionPct: number;
  riders: { threePl: Rider[]; own: Rider[] };
  roles: FruitRole[];
  userRoles: Record<string, string>;
};

export const DEFAULT_CONFIG: FruitConfig = {
  deliveryFee: 0, riderCharge3pl: 0, riderChargeOwn: 0, commissionPct: 0,
  riders: { threePl: [], own: [] }, roles: [], userRoles: {},
};

export function fullPermissions(): PermMatrix {
  const p: PermMatrix = {};
  AREAS.forEach(a => { p[a] = {}; ACTIONS.forEach(ac => { p[a][ac] = true; }); });
  return p;
}
/** Areas added after roles were first set up follow this older area until the role is saved again. */
const INHERITS: Partial<Record<Area, Area>> = { purchases: 'inventory', stocktake: 'inventory', daily: 'sales', suppliers: 'purchases' };
export function normalizePerms(raw?: PermMatrix): PermMatrix {
  const p: PermMatrix = {};
  const source = (a: Area): Record<string, boolean> | undefined => raw?.[a] ?? (INHERITS[a] ? source(INHERITS[a]!) : undefined);
  AREAS.forEach(a => {
    const from = source(a);
    p[a] = {};
    ACTIONS.forEach(ac => { p[a][ac] = from?.[ac] === true; });
  });
  return p;
}
export const isAdminName = (n?: string) => (n || '').toLowerCase().includes('admin');
