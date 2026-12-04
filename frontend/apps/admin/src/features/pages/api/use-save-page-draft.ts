import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import type { SaveDraft } from '@/features/editor/hooks';
import type { Issue, PageDocument } from '@/features/editor/types';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';

/** The autosave's save: PUT the draft on top of `revision` (409 when someone saved first). */
export const useSavePageDraft = (pageId: string): SaveDraft<PageDocument> => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useCallback(
        async (document, revision) => {
            const result = unwrap(
                await api.PUT('/api/pages/{id}/draft', {
                    params: { path: { id: pageId } },
                    body: { revision, document },
                }),
            );
            void queryClient.invalidateQueries({ queryKey: queryKeys.pages.list });
            return { revision: result.revision, issues: result.issues as Issue[] };
        },
        [api, pageId, queryClient],
    );
};
