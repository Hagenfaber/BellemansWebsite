import type { QueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import type { PageDetail } from '../types';

/**
 * After a publish, discard, schedule or restore: the page's own cache takes the server's answer, and
 * the list, versions, redirects (automatic 301s) and activity are refreshed.
 */
export const refreshAfterPageChange = (queryClient: QueryClient, detail: PageDetail): Promise<unknown> => {
    queryClient.setQueryData(queryKeys.pages.detail(detail.id), detail);
    return Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.pages.list }),
        queryClient.invalidateQueries({ queryKey: queryKeys.pages.versions(detail.id) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.redirects.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.activity.all }),
    ]);
};
