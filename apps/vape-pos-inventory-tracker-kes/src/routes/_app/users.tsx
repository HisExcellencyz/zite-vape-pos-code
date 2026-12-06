import { createFileRoute } from '@tanstack/react-router';
import { Guard } from '../../App';
import UsersPage from '../../pages/UsersPage';

export const Route = createFileRoute('/_app/users')({
  component: () => <Guard area="users"><UsersPage /></Guard>,
});
