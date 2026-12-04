import { useQuery } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import type { GlobalsDetail } from '../types';
import { toGlobalsDetail } from './to-globals-detail';

/** The site-wide values: draft and published. An editor holds its own copy, so no background refetch. */
export const useGlobalsQuery = () => {
    const api = useApiClient();

    return useQuery({
        queryKey: queryKeys.globals.detail,
        queryFn: async (): Promise<GlobalsDetail> => toGlobalsDetail(unwrap(await api.GET('/api/globals'))),
        refetchOnMount: 'always',
        refetchOnWindowFocus: false,
    });
};
