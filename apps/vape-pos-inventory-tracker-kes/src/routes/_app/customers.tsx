import { createFileRoute } from '@tanstack/react-router';
import { Guard } from '../../App';
import CustomersPage from '../../pages/CustomersPage';

export const Route = createFileRoute('/_app/customers')({
  component: () => <Guard area="customers"><CustomersPage /></Guard>,
});
