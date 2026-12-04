import type { QueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';

/** A redirect change refreshes the list and the activity feed, which logs every change. */
export const invalidateRedirectReads = (queryClient: QueryClient): Promise<unknown> =>
    Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.redirects.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.activity.all }),
    ]);
