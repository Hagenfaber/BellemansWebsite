import { unwrap } from '@/lib/api/api-error';
import { usePageActionMutation } from './use-page-action-mutation';

/** Throws the draft away: it becomes the published document again. */
export const useDiscardPageMutation = (pageId: string) =>
    usePageActionMutation(pageId, async (api, id) =>
        unwrap(await api.POST('/api/pages/{id}/discard', { params: { path: { id } } })),
    );
