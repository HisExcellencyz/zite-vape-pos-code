import { createFileRoute } from '@tanstack/react-router';
import Spoilage from '../../pages/Spoilage';
import { catalogQuery, defaultSpoilage, spoilageQuery } from '../../lib/queries';

export const Route = createFileRoute('/_app/spoilage')({
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.prefetchQuery(spoilageQuery(defaultSpoilage())), context.queryClient.prefetchQuery(catalogQuery)]);
  },
  component: Spoilage,
});
