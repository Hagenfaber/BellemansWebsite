import { unwrap } from '@/lib/api/api-error';
import { usePageActionMutation } from './use-page-action-mutation';

/** Publishes the draft; a 400 brings the issues that block it, shown in the publish dialog. */
export const usePublishPageMutation = (pageId: string) =>
    usePageActionMutation(
        pageId,
        async (api, id) => unwrap(await api.POST('/api/pages/{id}/publish', { params: { path: { id } } })),
        true,
    );
