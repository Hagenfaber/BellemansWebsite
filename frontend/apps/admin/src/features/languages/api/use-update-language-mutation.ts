import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import type { Language, UpdateLanguageRequest } from '../types';
import { invalidateLanguageReads } from './invalidate-language-reads';

export type UpdateLanguageInput = UpdateLanguageRequest & { code: string };

/** Renames a language or (un)publishes it; the API needs both fields every time. */
export const useUpdateLanguageMutation = () => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ code, name, isPublished }: UpdateLanguageInput): Promise<Language> =>
            unwrap(
                await api.PUT('/api/languages/{code}', {
                    params: { path: { code } },
                    body: { name: name.trim(), isPublished },
                }),
            ),
        meta: { inlineValidation: true },
        onSuccess: () => invalidateLanguageReads(queryClient),
    });
};
