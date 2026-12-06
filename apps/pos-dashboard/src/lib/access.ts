import { useQuery } from '@tanstack/react-query';
import { getMyFruitAccess } from '../functions/fruitSettings.functions';

export const accessQuery = { queryKey: ['roles', 'me'], queryFn: () => getMyFruitAccess(), staleTime: 60_000 };

/** The signed-in user's permissions. While loading, nothing is allowed. */
export function useAccess() {
  const { data } = useQuery(accessQuery);
  return { loaded: !!data, roleName: data?.roleName, can: (area: string, action = 'view') => data?.perms[area]?.[action] === true };
}
