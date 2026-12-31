import { createFileRoute } from '@tanstack/react-router';
import { purchasesQuery } from '../../lib/queries';
import Purchases from '../../pages/Purchases';

export const Route = createFileRoute('/_app/purchases')({ loader: ({ context }) => { return context.queryClient.prefetchQuery(purchasesQuery); }, component: Purchases });
