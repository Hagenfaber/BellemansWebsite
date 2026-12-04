import { useQuery } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import { tokenRenewDelay } from '../utils/preview';

/**
 * A short-lived token for the website's preview mode. It is renewed before it expires, so an open
 * builder keeps a working preview.
 */
export const usePreviewTokenQuery = () => {
    const api = useApiClient();

    return useQuery({
        queryKey: queryKeys.previewToken,
        queryFn: async () => unwrap(await api.POST('/api/preview-tokens')),
        staleTime: Number.POSITIVE_INFINITY,
        refetchOnWindowFocus: false,
        refetchInterval: (query) =>
            query.state.data ? tokenRenewDelay(query.state.data.expiresAt, Date.now()) : false,
    });
};
