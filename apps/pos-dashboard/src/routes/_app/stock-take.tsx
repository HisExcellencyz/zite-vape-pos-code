import { createFileRoute } from '@tanstack/react-router';
import { catalogQuery, stockTakesQuery } from '../../lib/queries';
import StockTake from '../../pages/StockTake';

export const Route = createFileRoute('/_app/stock-take')({
  loader: async ({ context }) => { await Promise.all([context.queryClient.prefetchQuery(catalogQuery), context.queryClient.prefetchQuery(stockTakesQuery)]); },
  component: StockTake,
});
