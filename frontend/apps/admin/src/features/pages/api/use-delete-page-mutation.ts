import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';

export type DeletePageInput = { pageId: string; redirectToPageId?: string };

/** Deletes a page (content-admin, never home); with a target, its old paths get 301s to it. */
export const useDeletePageMutation = () => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ pageId, redirectToPageId }: DeletePageInput): Promise<void> => {
            unwrap(
                await api.DELETE('/api/pages/{id}', {
                    params: { path: { id: pageId }, query: redirectToPageId ? { redirectToPageId } : {} },
                }),
            );
        },
        onSuccess: () =>
            Promise.all([
                queryClient.invalidateQueries({ queryKey: queryKeys.pages.all }),
                queryClient.invalidateQueries({ queryKey: queryKeys.redirects.all }),
            ]),
    });
};
