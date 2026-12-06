import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { catalogQuery } from '../../lib/queries';
import Inventory from '../../pages/Inventory';

export const Route = createFileRoute('/_app/inventory')({ validateSearch: z.object({ product: z.string().optional() }), loader: ({ context }) => { return context.queryClient.prefetchQuery(catalogQuery); }, component: Inventory });
