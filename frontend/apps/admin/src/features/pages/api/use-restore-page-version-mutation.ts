import { unwrap } from '@/lib/api/api-error';
import { usePageActionMutation } from './use-page-action-mutation';

/** Copies a published version into the draft. */
export const useRestorePageVersionMutation = (pageId: string, number: number) =>
    usePageActionMutation(pageId, async (api, id) =>
        unwrap(await api.POST('/api/pages/{id}/versions/{number}/restore', { params: { path: { id, number } } })),
    );
