import { useQuery } from '@tanstack/react-query';
import type { GlobalsDocument } from '@/features/editor/types';
import { toGlobalsDocument } from '@/features/editor/utils';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';

/** One published version of the globals; versions never change, so it is cached for good. */
export const useGlobalsVersionQuery = (number: number | undefined) => {
    const api = useApiClient();

    return useQuery({
        queryKey: queryKeys.globals.version(number ?? 0),
        queryFn: async (): Promise<GlobalsDocument> =>
            toGlobalsDocument(
                unwrap(await api.GET('/api/globals/versions/{number}', { params: { path: { number: number ?? 0 } } }))
                    .document,
            ),
        enabled: number !== undefined,
        staleTime: Number.POSITIVE_INFINITY,
    });
};
