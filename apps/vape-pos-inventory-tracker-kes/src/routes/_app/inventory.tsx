import { createFileRoute } from '@tanstack/react-router';
import { Guard } from '../../App';
import InventoryPage from '../../pages/InventoryPage';

export const Route = createFileRoute('/_app/inventory')({
  component: () => <Guard area="inventory"><InventoryPage /></Guard>,
});
