import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import type { Language } from '../types';
import { invalidateLanguageReads } from './invalidate-language-reads';

/** Makes a language the default, which also publishes it. */
export const useSetDefaultLanguageMutation = () => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (code: string): Promise<Language> =>
            unwrap(await api.PUT('/api/languages/{code}/default', { params: { path: { code } } })),
        meta: { inlineValidation: true },
        onSuccess: () => invalidateLanguageReads(queryClient),
    });
};
