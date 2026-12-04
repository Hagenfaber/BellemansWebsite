import { useMutation, useQueryClient } from '@tanstack/react-query';
import { type ApiClient, useApiClient } from '@/lib/api/client';
import type { PageDetail } from '../types';
import { refreshAfterPageChange } from './invalidate-page-reads';
import { toPageDetail } from './to-page-detail';

type PageActionRequest = (api: ApiClient, pageId: string) => Promise<Parameters<typeof toPageDetail>[0]>;

/**
 * The shared shape of publish, discard and version restore: a POST on the page that answers with the
 * page. With `inlineValidation` (publish) a 400 with issues is shown by the caller instead of toasted.
 */
export const usePageActionMutation = (pageId: string, request: PageActionRequest, inlineValidation = false) => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (): Promise<PageDetail> => toPageDetail(await request(api, pageId)),
        meta: { inlineValidation },
        onSuccess: (detail) => refreshAfterPageChange(queryClient, detail),
    });
};
