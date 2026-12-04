import { useQuery } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import type { Redirect } from '../types';

/** Every redirect, automatic and manual, with its hit count. Content admins only. */
export const useRedirectsQuery = () => {
    const api = useApiClient();

    return useQuery({
        queryKey: queryKeys.redirects.all,
        queryFn: async (): Promise<Redirect[]> => unwrap(await api.GET('/api/redirects')),
    });
};
