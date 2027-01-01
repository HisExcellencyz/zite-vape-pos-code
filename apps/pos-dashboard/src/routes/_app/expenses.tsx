import { createFileRoute } from '@tanstack/react-router';
import { dailyQuery } from '../../lib/queries';
import Expenses from '../../pages/Expenses';

export const Route = createFileRoute('/_app/expenses')({ loader: ({ context }) => context.queryClient.prefetchQuery(dailyQuery), component: Expenses });
