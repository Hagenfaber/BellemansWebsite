import { useCallback } from 'react';
import type { SaveDraft } from '@/features/editor/hooks';
import type { GlobalsDocument, Issue } from '@/features/editor/types';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';

/** The autosave's save for the globals: PUT the draft on top of `revision` (409 when someone saved first). */
export const useSaveGlobalsDraft = (): SaveDraft<GlobalsDocument> => {
    const api = useApiClient();

    return useCallback(
        async (document, revision) => {
            const result = unwrap(await api.PUT('/api/globals/draft', { body: { revision, document } }));
            return { revision: result.revision, issues: result.issues as Issue[] };
        },
        [api],
    );
};
