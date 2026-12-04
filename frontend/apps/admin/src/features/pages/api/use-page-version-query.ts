import { useQuery } from '@tanstack/react-query';
import type { PageDocument } from '@/features/editor/types';
import { toPageDocument } from '@/features/editor/utils';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';

/** One published version's document; versions never change, so it is cached for good. */
export const usePageVersionQuery = (pageId: string, number: number | undefined) => {
    const api = useApiClient();

    return useQuery({
        queryKey: queryKeys.pages.version(pageId, number ?? 0),
        queryFn: async (): Promise<PageDocument> => {
            const version = unwrap(
                await api.GET('/api/pages/{id}/versions/{number}', {
                    params: { path: { id: pageId, number: number ?? 0 } },
                }),
            );
            return toPageDocument(version.document);
        },
        enabled: number !== undefined,
        staleTime: Number.POSITIVE_INFINITY,
    });
};
