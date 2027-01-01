import { queryOptions } from '@tanstack/react-query';
import { getCustomers } from '../functions/getCustomers.functions';
import { getCatalog } from '../functions/getCatalog.functions';

export const customersQuery = queryOptions({ queryKey: ['customers', 'list'], queryFn: () => getCustomers({ data: {} }) });
export const catalogQuery = queryOptions({ queryKey: ['products', 'catalog'], queryFn: () => getCatalog({ data: {} }) });
import { getDailyRecords } from '../functions/dailyRecords.functions';
import { getDashboard } from '../functions/getDashboard.functions';
import { getSales } from '../functions/getSales.functions';
import { getSpoilage } from '../functions/getSpoilage.functions';
import { getPurchases } from '../functions/purchases.functions';
import { getStockTakes } from '../functions/stockTake.functions';
import { getSupplierNames, getSuppliers } from '../functions/suppliers.functions';

export const purchasesQuery = queryOptions({ queryKey: ['purchases', 'list'], queryFn: () => getPurchases() });
export const suppliersQuery = queryOptions({ queryKey: ['suppliers', 'list'], queryFn: () => getSuppliers() });
export const supplierNamesQuery = queryOptions({ queryKey: ['suppliers', 'names'], queryFn: () => getSupplierNames() });
export const dailyQuery = queryOptions({ queryKey: ['daily', 'list'], queryFn: () => getDailyRecords() });
export const stockTakesQuery = queryOptions({ queryKey: ['stock-takes', 'list'], queryFn: () => getStockTakes() });

export const dashboardQuery = (from: string, to: string) =>
  queryOptions({ queryKey: ['dashboard', { from, to }], queryFn: () => getDashboard({ data: { from, to } }) });
export type SalesArgs = Parameters<typeof getSales>[0]['data'];
export const salesQuery = (args: SalesArgs) =>
  queryOptions({ queryKey: ['sales', 'list', args], queryFn: () => getSales({ data: args }) });
export type SpoilageArgs = Parameters<typeof getSpoilage>[0]['data'];
export const spoilageQuery = (args: SpoilageArgs) =>
  queryOptions({ queryKey: ['spoilage', 'list', args], queryFn: () => getSpoilage({ data: args }) });

const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
/** The Dashboard's default range: today. */
export const todayRange = () => {
  const t = day(new Date());
  return { from: t.toISOString(), to: new Date(t.getTime() + 86400000).toISOString() };
};
export const defaultSales: SalesArgs = { search: '', paymentMethod: '', page: 0, sortDir: 'desc', from: undefined, to: undefined };
export const defaultSpoilage = (): SpoilageArgs => {
  const n = new Date();
  return { reason: '', from: `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-01`, to: undefined };
};
