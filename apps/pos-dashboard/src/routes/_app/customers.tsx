import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { customersQuery } from '../../lib/queries';
import Customers from '../../pages/Customers';

export const Route = createFileRoute('/_app/customers')({ validateSearch: z.object({ aging: z.string().optional() }), loader: ({ context }) => { return context.queryClient.prefetchQuery(customersQuery); }, component: Customers });
