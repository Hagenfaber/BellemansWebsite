import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { invalidateLanguageReads } from './invalidate-language-reads';

/** Deletes a language and all of its translations. The default language cannot be deleted. */
export const useDeleteLanguageMutation = () => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (code: string): Promise<void> => {
            unwrap(await api.DELETE('/api/languages/{code}', { params: { path: { code } } }));
        },
        meta: { inlineValidation: true },
        onSuccess: () => invalidateLanguageReads(queryClient),
    });
};
