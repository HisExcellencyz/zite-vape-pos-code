import { createFileRoute } from '@tanstack/react-router';
import { Guard } from '../../App';
import StoragesPage from '../../pages/StoragesPage';

export const Route = createFileRoute('/_app/storages')({
  component: () => <Guard area="inventory"><StoragesPage /></Guard>,
});
