import { useQuery } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';

/** Optional features of this deployment, e.g. machine translation when a DeepL key is configured. */
export const useFeaturesQuery = () => {
    const api = useApiClient();

    return useQuery({
        queryKey: queryKeys.features,
        queryFn: async () => unwrap(await api.GET('/api/features')),
        staleTime: Number.POSITIVE_INFINITY,
    });
};
