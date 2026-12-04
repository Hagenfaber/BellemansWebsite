import { useQuery } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import type { PageVersionSummary } from '../types';

/** The published versions of a page, newest first. */
export const usePageVersionsQuery = (pageId: string) => {
    const api = useApiClient();

    return useQuery({
        queryKey: queryKeys.pages.versions(pageId),
        queryFn: async (): Promise<PageVersionSummary[]> =>
            [...unwrap(await api.GET('/api/pages/{id}/versions', { params: { path: { id: pageId } } }))].sort(
                (a, b) => b.number - a.number,
            ),
    });
};
