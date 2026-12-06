import { createFileRoute } from '@tanstack/react-router';
import { Guard } from '../../App';
import PurchaseOrdersPage from '../../pages/PurchaseOrdersPage';

export const Route = createFileRoute('/_app/purchase-orders')({
  component: () => <Guard area="purchaseOrders"><PurchaseOrdersPage /></Guard>,
});
