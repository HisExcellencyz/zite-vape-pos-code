import { createFileRoute } from '@tanstack/react-router';
import Pos from '../../pages/Pos';
import { catalogQuery, customersQuery } from '../../lib/queries';

export const Route = createFileRoute('/_app/pos')({
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.prefetchQuery(catalogQuery), context.queryClient.prefetchQuery(customersQuery)]);
  },
  component: Pos,
});
