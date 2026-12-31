import { createFileRoute } from '@tanstack/react-router';
import { dailyQuery } from '../../lib/queries';
import DailyRecord from '../../pages/DailyRecord';

export const Route = createFileRoute('/_app/daily')({ loader: ({ context }) => context.queryClient.prefetchQuery(dailyQuery), component: DailyRecord });
