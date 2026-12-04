import { useQuery } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import type { MediaDetail } from '../types';

/** One media item with every place that uses it. Waits while there is no id. */
export const useMediaDetailQuery = (id: string | undefined) => {
    const api = useApiClient();

    return useQuery({
        queryKey: queryKeys.media.detail(id ?? ''),
        queryFn: async (): Promise<MediaDetail> =>
            unwrap(await api.GET('/api/media/{id}', { params: { path: { id: id ?? '' } } })),
        enabled: Boolean(id),
    });
};
