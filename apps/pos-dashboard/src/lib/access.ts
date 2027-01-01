import { useQuery } from '@tanstack/react-query';
import { getMyFruitAccess } from '../functions/fruitSettings.functions';

// Also carries the purchases waiting for this user. It refreshes when the app is opened, when the user comes back to it and
// when they change page after 5 minutes. There is no timer: every request counts towards the Zite plan's monthly runs.
export const accessQuery = { queryKey: ['roles', 'me'], queryFn: () => getMyFruitAccess(), staleTime: 300_000, refetchOnWindowFocus: true, refetchOnMount: true };

type Arrivals = Awaited<ReturnType<typeof getMyFruitAccess>>['arrivals'];
const NONE: Arrivals = [];

/** The signed-in user's permissions. While loading, nothing is allowed. */
export function useAccess() {
  const { data, isLoading } = useQuery(accessQuery);
  return { loaded: !!data, waiting: isLoading, roleName: data?.roleName, arrivals: data?.arrivals ?? NONE, can: (area: string, action = 'view') => data?.perms[area]?.[action] === true };
}
