import { useQuery } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import type { GlobalsVersionSummary } from '../types';

/** The published versions of the globals, newest first. */
export const useGlobalsVersionsQuery = () => {
    const api = useApiClient();

    return useQuery({
        queryKey: queryKeys.globals.versions,
        queryFn: async (): Promise<GlobalsVersionSummary[]> =>
            [...unwrap(await api.GET('/api/globals/versions'))].sort((a, b) => b.number - a.number),
    });
};
