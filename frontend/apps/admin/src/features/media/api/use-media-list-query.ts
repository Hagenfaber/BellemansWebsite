import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import type { MediaItem, MediaKind } from '../types';

export type MediaListFilters = {
    kind?: MediaKind;
    search?: string;
};

/**
 * The media library, newest first as the API sorts it, with each item's usage count. A blank search
 * is no search. While a new filter loads, the previous result stays on screen instead of a skeleton.
 */
export const useMediaListQuery = ({ kind, search }: MediaListFilters = {}) => {
    const api = useApiClient();
    const filters = { kind, search: search?.trim() || undefined };

    return useQuery({
        queryKey: queryKeys.media.list(filters),
        queryFn: async (): Promise<MediaItem[]> => unwrap(await api.GET('/api/media', { params: { query: filters } })),
        placeholderData: keepPreviousData,
    });
};
