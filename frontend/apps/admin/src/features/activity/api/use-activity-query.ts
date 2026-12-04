import { useQuery } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import type { ActivityEntry } from '../types';

/** The `limit` most recent changes to the website, newest first. */
export const useActivityQuery = (limit: number) => {
    const api = useApiClient();

    return useQuery({
        queryKey: queryKeys.activity.list(limit),
        queryFn: async (): Promise<ActivityEntry[]> =>
            unwrap(await api.GET('/api/activity', { params: { query: { limit } } })),
    });
};
