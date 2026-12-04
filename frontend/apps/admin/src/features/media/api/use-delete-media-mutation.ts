import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { invalidateMediaReads } from './invalidate-media-reads';

/**
 * Deletes an unused media item. A 409 means it is still used: its problem carries the usages, which
 * {@link mediaInUseUsages} reads, and the caller shows them instead of a toast.
 */
export const useDeleteMediaMutation = () => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string): Promise<void> => {
            unwrap(await api.DELETE('/api/media/{id}', { params: { path: { id } } }));
        },
        meta: { inlineValidation: true },
        onSuccess: (_data, id) => invalidateMediaReads(queryClient, id),
    });
};
