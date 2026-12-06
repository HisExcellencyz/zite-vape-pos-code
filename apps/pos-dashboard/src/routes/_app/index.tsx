import { createFileRoute } from '@tanstack/react-router';
import Dashboard from '../../pages/Dashboard';
import { dashboardQuery, todayRange } from '../../lib/queries';

export const Route = createFileRoute('/_app/')({
  loader: async ({ context }) => {
    const { from, to } = todayRange();
    await context.queryClient.prefetchQuery(dashboardQuery(from, to));
  },
  component: Dashboard,
});
