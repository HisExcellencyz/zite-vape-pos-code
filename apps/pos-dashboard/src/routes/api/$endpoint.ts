import { createFileRoute } from '@tanstack/react-router';
import { signedIn } from 'zitejs/start';
import { classicAnswers, classicHandlers } from '../../lib/classicApi';
import { archiveToSheets } from '../../functions/archiveToSheets.functions';
import { completeSale } from '../../functions/completeSale.functions';
import { deleteCustomer } from '../../functions/deleteCustomer.functions';
import { deleteProduct } from '../../functions/deleteProduct.functions';
import { deleteUnit } from '../../functions/deleteUnit.functions';
import { getCatalog } from '../../functions/getCatalog.functions';
import { getCustomers } from '../../functions/getCustomers.functions';
import { getCustomerStatement } from '../../functions/getCustomerStatement.functions';
import { getDashboard } from '../../functions/getDashboard.functions';
import { getSaleItems } from '../../functions/getSaleItems.functions';
import { getSales } from '../../functions/getSales.functions';
import { getSpoilage } from '../../functions/getSpoilage.functions';
import { importCustomers } from '../../functions/importCustomers.functions';
import { importProducts } from '../../functions/importProducts.functions';
import { importSpoilage } from '../../functions/importSpoilage.functions';
import { logSpoilage } from '../../functions/logSpoilage.functions';
import { receiveStock } from '../../functions/receiveStock.functions';
import { recordPayment } from '../../functions/recordPayment.functions';
import { saveCustomer } from '../../functions/saveCustomer.functions';
import { saveProduct } from '../../functions/saveProduct.functions';
import { saveUnit } from '../../functions/saveUnit.functions';

// Classic's /api/<id> URLs, for callers outside the app. Outside callers reach the publicFn ones; a signedInFn
// answers only the app's own pages. Delete this file and src/lib/classicApi.ts once nothing calls them.
const functions = {
  archiveToSheets,
  completeSale,
  deleteCustomer,
  deleteProduct,
  deleteUnit,
  getCatalog,
  getCustomers,
  getCustomerStatement,
  getDashboard,
  getSaleItems,
  getSales,
  getSpoilage,
  importCustomers,
  importProducts,
  importSpoilage,
  logSpoilage,
  receiveStock,
  recordPayment,
  saveCustomer,
  saveProduct,
  saveUnit,
};

export const Route = createFileRoute('/api/$endpoint')({
  // The browser's bundle keeps staticData, and with it these functions, which is what keeps them in the build.
  staticData: { description: "Classic's /api/<id> URLs", classicApi: Object.keys(functions) },
  server: {
    middleware: [classicAnswers, signedIn],
    handlers: classicHandlers(functions),
  },
});
