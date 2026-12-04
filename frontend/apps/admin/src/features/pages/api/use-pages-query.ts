import { useQuery } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import type { PageSummary } from '../types';

/** Every page with its status, in menu order. */
export const usePagesQuery = () => {
    const api = useApiClient();

    return useQuery({
        queryKey: queryKeys.pages.list,
        queryFn: async (): Promise<PageSummary[]> =>
            [...unwrap(await api.GET('/api/pages'))].sort((a, b) => a.sortOrder - b.sortOrder),
    });
};
