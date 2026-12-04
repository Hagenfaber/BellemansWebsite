import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import { MESSAGES_TEXT } from '../utils/messages-text';

/** Queues a failed message again, due now; the dispatcher picks it up within about 10 seconds. */
export const useRetryContactRequestMutation = () => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string): Promise<void> => {
            unwrap(await api.POST('/api/contact-requests/{id}/retry', { params: { path: { id } } }));
        },
        meta: { successMessage: MESSAGES_TEXT.retry.done },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.contactRequests.all }),
    });
};
