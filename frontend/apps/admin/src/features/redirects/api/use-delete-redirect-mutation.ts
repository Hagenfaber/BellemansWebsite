import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { invalidateRedirectReads } from './invalidate-redirect-reads';

/**
 * Deletes a redirect. Refreshes on failure too: a 404 means someone else already deleted it, and the
 * list should stop showing it. The query client toasts the failure.
 */
export const useDeleteRedirectMutation = () => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string): Promise<void> => {
            unwrap(await api.DELETE('/api/redirects/{id}', { params: { path: { id } } }));
        },
        onSettled: () => invalidateRedirectReads(queryClient),
    });
};
