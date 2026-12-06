import { createFileRoute } from '@tanstack/react-router';
import { Guard } from '../../App';
import ReportsPage from '../../pages/ReportsPage';

export const Route = createFileRoute('/_app/reports')({
  component: () => <Guard area="dailyReports"><ReportsPage /></Guard>,
});
