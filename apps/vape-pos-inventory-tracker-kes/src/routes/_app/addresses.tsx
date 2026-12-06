import { createFileRoute } from '@tanstack/react-router';
import { Guard } from '../../App';
import AddressesPage from '../../pages/AddressesPage';

export const Route = createFileRoute('/_app/addresses')({
  component: () => <Guard area="addresses"><AddressesPage /></Guard>,
});
