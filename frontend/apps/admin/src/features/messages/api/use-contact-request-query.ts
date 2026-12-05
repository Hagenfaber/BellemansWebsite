import { useQuery } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import type { ContactRequestDetail } from '../types';
import { DETAIL_PENDING_REFETCH_INTERVAL_MS } from '../utils/message-rules';
import { deliveryStatuses, pendingRefetchInterval } from '../utils/message-status';

/**
 * One message with its contact details and delivery attempts. While it waits for delivery it refreshes,
 * so a retried message (or its automatic reply) turns "Verzonden" without reopening it.
 */
export const useContactRequestQuery = (id: string) => {
    const api = useApiClient();

    return useQuery({
        queryKey: queryKeys.contactRequests.detail(id),
        queryFn: async (): Promise<ContactRequestDetail> =>
            unwrap(await api.GET('/api/contact-requests/{id}', { params: { path: { id } } })),
        refetchInterval: (query) => {
            const data = query.state.data;
            const statuses = data
                ? deliveryStatuses({ status: data.status, autoReplyStatus: data.autoReply?.status })
                : [];
            return pendingRefetchInterval(statuses, DETAIL_PENDING_REFETCH_INTERVAL_MS);
        },
    });
};
