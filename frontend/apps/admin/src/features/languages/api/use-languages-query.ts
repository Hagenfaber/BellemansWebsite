import { useQuery } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import type { Language } from '../types';

/** Every language, published or not, the default first, with its translation counts. */
export const useLanguagesQuery = () => {
    const api = useApiClient();

    return useQuery({
        queryKey: queryKeys.languages.all,
        queryFn: async (): Promise<Language[]> => unwrap(await api.GET('/api/languages')),
    });
};
