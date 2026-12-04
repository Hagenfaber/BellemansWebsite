import { useQuery } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import type { ContactRequestDetail } from '../types';
import { DETAIL_PENDING_REFETCH_INTERVAL_MS } from '../utils/message-rules';
import { pendingRefetchInterval } from '../utils/message-status';

/**
 * One message with its contact details and delivery attempts. While it waits for delivery it refreshes,
 * so a retried message turns "Verzonden" without reopening it.
 */
export const useContactRequestQuery = (id: string) => {
    const api = useApiClient();

    return useQuery({
        queryKey: queryKeys.contactRequests.detail(id),
        queryFn: async (): Promise<ContactRequestDetail> =>
            unwrap(await api.GET('/api/contact-requests/{id}', { params: { path: { id } } })),
        refetchInterval: (query) => {
            const status = query.state.data?.status;
            return pendingRefetchInterval(status ? [status] : [], DETAIL_PENDING_REFETCH_INTERVAL_MS);
        },
    });
};
