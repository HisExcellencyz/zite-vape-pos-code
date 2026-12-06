import { createFileRoute } from '@tanstack/react-router';
import { Guard } from '../../App';
import DashboardPage from '../../pages/DashboardPage';

export const Route = createFileRoute('/_app/')({
  component: () => <Guard area="reports"><DashboardPage /></Guard>,
});
