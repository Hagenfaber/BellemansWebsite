import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import type { ContactRequestPage, ContactRequestStatus } from '../types';
import { LIST_PENDING_REFETCH_INTERVAL_MS } from '../utils/message-rules';
import { deliveryStatuses, pendingRefetchInterval } from '../utils/message-status';

export type ContactRequestsQueryInput = {
    /** No status lists every message. */
    status?: ContactRequestStatus;
    skip: number;
    take: number;
};

/**
 * One page of contact messages, newest first as the API sorts them. While another page or filter
 * loads, the previous one stays on screen; while a shown message waits for delivery, the page refreshes.
 */
export const useContactRequestsQuery = ({ status, skip, take }: ContactRequestsQueryInput) => {
    const api = useApiClient();
    const filters = { status, skip, take };

    return useQuery({
        queryKey: queryKeys.contactRequests.list(filters),
        queryFn: async (): Promise<ContactRequestPage> =>
            unwrap(await api.GET('/api/contact-requests', { params: { query: filters } })),
        placeholderData: keepPreviousData,
        refetchInterval: (query) =>
            pendingRefetchInterval(
                (query.state.data?.items ?? []).flatMap(deliveryStatuses),
                LIST_PENDING_REFETCH_INTERVAL_MS,
            ),
    });
};
