import { useQuery } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import type { PageDetail } from '../types';
import { toPageDetail } from './to-page-detail';

/**
 * One page with its draft and published document. Always fetched fresh when the builder opens (a cached
 * draft could be an older revision); the builder then edits its own copy, so no background refetch.
 */
export const usePageQuery = (pageId: string) => {
    const api = useApiClient();

    return useQuery({
        queryKey: queryKeys.pages.detail(pageId),
        queryFn: async (): Promise<PageDetail> =>
            toPageDetail(unwrap(await api.GET('/api/pages/{id}', { params: { path: { id: pageId } } }))),
        refetchOnMount: 'always',
        refetchOnWindowFocus: false,
    });
};
