import { createFileRoute } from '@tanstack/react-router';
import { Guard } from '../../App';
import SuppliersPage from '../../pages/SuppliersPage';

export const Route = createFileRoute('/_app/suppliers')({
  component: () => <Guard area="suppliers"><SuppliersPage /></Guard>,
});
