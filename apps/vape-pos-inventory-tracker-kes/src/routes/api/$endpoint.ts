import { createFileRoute } from '@tanstack/react-router';
import { anyone } from 'zitejs/start';
import { classicAnswers, classicHandlers } from '../../lib/classicApi';
import { adjustStorageStock } from '../../functions/adjustStorageStock.functions';
import { applySaleDeductions } from '../../functions/applySaleDeductions.functions';
import { applySaleRevenues } from '../../functions/applySaleRevenues.functions';
import { assignRole } from '../../functions/assignRole.functions';
import { bulkDeleteRecords } from '../../functions/bulkDeleteRecords.functions';
import { bulkUpdateCategories } from '../../functions/bulkUpdateCategories.functions';
import { bulkUpdateProducts } from '../../functions/bulkUpdateProducts.functions';
import { createExpense } from '../../functions/createExpense.functions';
import { createIncome } from '../../functions/createIncome.functions';
import { createPurchase } from '../../functions/createPurchase.functions';
import { createSale } from '../../functions/createSale.functions';
import { deleteEntry } from '../../functions/deleteEntry.functions';
import { deleteRecord } from '../../functions/deleteRecord.functions';
import { exportCsv } from '../../functions/exportCsv.functions';
import { exportLpoCsv } from '../../functions/exportLpoCsv.functions';
import { generateLpoPdf } from '../../functions/generateLpoPdf.functions';
import { getAddresses } from '../../functions/getAddresses.functions';
import { getBranches } from '../../functions/getBranches.functions';
import { getCategories } from '../../functions/getCategories.functions';
import { getCustomerDetails } from '../../functions/getCustomerDetails.functions';
import { getCustomers } from '../../functions/getCustomers.functions';
import { getDashboard } from '../../functions/getDashboard.functions';
import { getExpenses } from '../../functions/getExpenses.functions';
import { getHistory } from '../../functions/getHistory.functions';
import { getIncome } from '../../functions/getIncome.functions';
import { getInventoryValuation } from '../../functions/getInventoryValuation.functions';
import { getMyPermissions } from '../../functions/getMyPermissions.functions';
import { getProducts } from '../../functions/getProducts.functions';
import { getProductSales } from '../../functions/getProductSales.functions';
import { getProductSalesSummary } from '../../functions/getProductSalesSummary.functions';
import { getPurchaseOrders } from '../../functions/getPurchaseOrders.functions';
import { getPurchases } from '../../functions/getPurchases.functions';
import { getRoles } from '../../functions/getRoles.functions';
import { getSales } from '../../functions/getSales.functions';
import { getSettings } from '../../functions/getSettings.functions';
import { getStorages } from '../../functions/getStorages.functions';
import { getSupplierDetails } from '../../functions/getSupplierDetails.functions';
import { getSuppliers } from '../../functions/getSuppliers.functions';
import { getUsers } from '../../functions/getUsers.functions';
import { importCsv } from '../../functions/importCsv.functions';
import { importEntries } from '../../functions/importEntries.functions';
import { importLpos } from '../../functions/importLpos.functions';
import { importPurchases } from '../../functions/importPurchases.functions';
import { importSales } from '../../functions/importSales.functions';
import { importStorageStock } from '../../functions/importStorageStock.functions';
import { inviteUser } from '../../functions/inviteUser.functions';
import { manageHeldOrders } from '../../functions/manageHeldOrders.functions';
import { managePettyCash } from '../../functions/managePettyCash.functions';
import { manageSupplierBills } from '../../functions/manageSupplierBills.functions';
import { manageSupplierSupplies } from '../../functions/manageSupplierSupplies.functions';
import { monthlyArchival } from '../../functions/monthlyArchival.functions';
import { recordDeposit } from '../../functions/recordDeposit.functions';
import { revokeInvite } from '../../functions/revokeInvite.functions';
import { saveAddress } from '../../functions/saveAddress.functions';
import { saveBranch } from '../../functions/saveBranch.functions';
import { saveCategory } from '../../functions/saveCategory.functions';
import { saveCustomer } from '../../functions/saveCustomer.functions';
import { saveCustomerLocation } from '../../functions/saveCustomerLocation.functions';
import { saveProduct } from '../../functions/saveProduct.functions';
import { savePurchaseOrder } from '../../functions/savePurchaseOrder.functions';
import { saveRole } from '../../functions/saveRole.functions';
import { saveSettings } from '../../functions/saveSettings.functions';
import { saveStorage } from '../../functions/saveStorage.functions';
import { saveSupplier } from '../../functions/saveSupplier.functions';
import { syncSupplierAddresses } from '../../functions/syncSupplierAddresses.functions';
import { syncToGoogleSheets } from '../../functions/syncToGoogleSheets.functions';
import { transferStock } from '../../functions/transferStock.functions';
import { updateEntry } from '../../functions/updateEntry.functions';
import { uploadProductImage } from '../../functions/uploadProductImage.functions';
import { verifyPurchaseOrder } from '../../functions/verifyPurchaseOrder.functions';

// Classic's /api/<id> URLs, for callers outside the app. Outside callers reach the publicFn ones; a signedInFn
// answers only the app's own pages. Delete this file and src/lib/classicApi.ts once nothing calls them.
const functions = {
  adjustStorageStock,
  applySaleDeductions,
  applySaleRevenues,
  assignRole,
  bulkDeleteRecords,
  bulkUpdateCategories,
  bulkUpdateProducts,
  createExpense,
  createIncome,
  createPurchase,
  createSale,
  deleteEntry,
  deleteRecord,
  exportCsv,
  exportLpoCsv,
  generateLpoPdf,
  getAddresses,
  getBranches,
  getCategories,
  getCustomerDetails,
  getCustomers,
  getDashboard,
  getExpenses,
  getHistory,
  getIncome,
  getInventoryValuation,
  getMyPermissions,
  getProducts,
  getProductSales,
  getProductSalesSummary,
  getPurchaseOrders,
  getPurchases,
  getRoles,
  getSales,
  getSettings,
  getStorages,
  getSupplierDetails,
  getSuppliers,
  getUsers,
  importCsv,
  importEntries,
  importLpos,
  importPurchases,
  importSales,
  importStorageStock,
  inviteUser,
  manageHeldOrders,
  managePettyCash,
  manageSupplierBills,
  manageSupplierSupplies,
  monthlyArchival,
  recordDeposit,
  revokeInvite,
  saveAddress,
  saveBranch,
  saveCategory,
  saveCustomer,
  saveCustomerLocation,
  saveProduct,
  savePurchaseOrder,
  saveRole,
  saveSettings,
  saveStorage,
  saveSupplier,
  syncSupplierAddresses,
  syncToGoogleSheets,
  transferStock,
  updateEntry,
  uploadProductImage,
  verifyPurchaseOrder,
};

export const Route = createFileRoute('/api/$endpoint')({
  // The browser's bundle keeps staticData, and with it these functions, which is what keeps them in the build.
  staticData: { description: "Classic's /api/<id> URLs", classicApi: Object.keys(functions) },
  server: {
    middleware: [classicAnswers, anyone],
    handlers: classicHandlers(functions),
  },
});
