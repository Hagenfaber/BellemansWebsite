import { useQuery } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { useAuth } from '@/lib/auth/use-auth';
import { queryKeys } from '@/lib/query-keys';
import type { ContactRequestsSummary } from '../types';
import { SUMMARY_REFETCH_INTERVAL_MS } from '../utils/message-rules';

/**
 * How many messages failed or wait for delivery, refreshed every minute. Only content admins may read
 * messages, so for anyone else the query never runs (the API would answer 403).
 */
export const useContactRequestsSummaryQuery = () => {
    const api = useApiClient();
    const { can } = useAuth();

    return useQuery({
        queryKey: queryKeys.contactRequests.summary,
        queryFn: async (): Promise<ContactRequestsSummary> => unwrap(await api.GET('/api/contact-requests/summary')),
        enabled: can('manageMessages'),
        refetchInterval: SUMMARY_REFETCH_INTERVAL_MS,
    });
};
