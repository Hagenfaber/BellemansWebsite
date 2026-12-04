import { hashKey, type QueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';

/**
 * A media change refreshes every media list and detail, and the activity feed, which logs it. After a
 * delete the deleted item's detail is left alone: refetching it would only answer 404 in the panel
 * that is closing.
 */
export const invalidateMediaReads = (queryClient: QueryClient, deletedId?: string): Promise<unknown> => {
    const deletedHash = deletedId ? hashKey(queryKeys.media.detail(deletedId)) : undefined;

    return Promise.all([
        queryClient.invalidateQueries({
            queryKey: queryKeys.media.all,
            predicate: (query) => query.queryHash !== deletedHash,
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.activity.all }),
    ]);
};
