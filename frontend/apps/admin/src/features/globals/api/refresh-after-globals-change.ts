import type { QueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import type { GlobalsDetail } from '../types';

/** After a publish, discard or restore: the cache takes the server's answer; versions and activity refresh. */
export const refreshAfterGlobalsChange = (queryClient: QueryClient, detail: GlobalsDetail): Promise<unknown> => {
    queryClient.setQueryData(queryKeys.globals.detail, detail);
    return Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.globals.versions }),
        queryClient.invalidateQueries({ queryKey: queryKeys.activity.all }),
    ]);
};
