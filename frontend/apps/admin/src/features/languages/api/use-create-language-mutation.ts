import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import type { Language } from '../types';
import { type CreateLanguageInput, createLanguageSchema } from '../utils/language-schemas';
import { invalidateLanguageReads } from './invalidate-language-reads';

/** Adds an unpublished language. A 400 or 409 is shown on the form, not as a toast. */
export const useCreateLanguageMutation = () => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (input: CreateLanguageInput): Promise<Language> =>
            unwrap(await api.POST('/api/languages', { body: createLanguageSchema.parse(input) })),
        meta: { inlineValidation: true },
        onSuccess: () => invalidateLanguageReads(queryClient),
    });
};
