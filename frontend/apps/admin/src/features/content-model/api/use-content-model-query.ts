import { useQuery } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import type { ContentModel } from '../types';
import { parseContentModel } from '../utils/parse-content-model';

/** The section library. It only changes with a deploy, so it is fetched once per session. */
export const useContentModelQuery = () => {
    const api = useApiClient();

    return useQuery({
        queryKey: queryKeys.contentModel,
        queryFn: async (): Promise<ContentModel> => parseContentModel(unwrap(await api.GET('/api/content-model'))),
        staleTime: Number.POSITIVE_INFINITY,
    });
};
