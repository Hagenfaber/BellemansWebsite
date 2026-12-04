import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import { MESSAGES_TEXT } from '../utils/messages-text';

/** Deletes a message and its delivery attempts for good. */
export const useDeleteContactRequestMutation = () => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string): Promise<void> => {
            unwrap(await api.DELETE('/api/contact-requests/{id}', { params: { path: { id } } }));
        },
        meta: { successMessage: MESSAGES_TEXT.remove.done },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.contactRequests.all }),
    });
};
