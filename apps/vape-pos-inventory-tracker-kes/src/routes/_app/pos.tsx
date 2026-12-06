import { createFileRoute } from '@tanstack/react-router';
import { Guard } from '../../App';
import POSPage from '../../pages/POSPage';

export const Route = createFileRoute('/_app/pos')({
  component: () => <Guard area="pos"><POSPage /></Guard>,
});
