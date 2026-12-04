import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';

/** A draft copy of a page; resolves with the copy's id. */
export const useDuplicatePageMutation = () => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (pageId: string): Promise<string> =>
            unwrap(await api.POST('/api/pages/{id}/duplicate', { params: { path: { id: pageId } } })).id,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.pages.list }),
    });
};
