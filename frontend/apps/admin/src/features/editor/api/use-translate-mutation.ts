import { useMutation } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import type { TranslationFormat } from '../utils/translation-jobs';

export type TranslateInput = {
    sourceLanguage: string;
    targetLanguage: string;
    format: TranslationFormat;
    texts: string[];
};

/**
 * Machine-translates texts through the Admin API (DeepL), in their order. Nothing to invalidate:
 * the caller puts the translations into the document, which autosaves.
 */
export const useTranslateMutation = () => {
    const api = useApiClient();

    return useMutation({
        mutationFn: async (input: TranslateInput): Promise<string[]> =>
            unwrap(await api.POST('/api/translations', { body: input })).texts,
        meta: { handlesErrors: true },
    });
};
