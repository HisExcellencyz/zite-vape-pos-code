import { createFileRoute } from '@tanstack/react-router';
import Sales from '../../pages/Sales';
import { defaultSales, salesQuery } from '../../lib/queries';

export const Route = createFileRoute('/_app/sales')({
  loader: ({ context }) => context.queryClient.prefetchQuery(salesQuery(defaultSales)),
  component: Sales,
});
