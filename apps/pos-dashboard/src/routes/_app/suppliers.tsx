import { createFileRoute } from '@tanstack/react-router';
import { suppliersQuery } from '../../lib/queries';
import Suppliers from '../../pages/Suppliers';

export const Route = createFileRoute('/_app/suppliers')({ loader: ({ context }) => context.queryClient.prefetchQuery(suppliersQuery), component: Suppliers });
