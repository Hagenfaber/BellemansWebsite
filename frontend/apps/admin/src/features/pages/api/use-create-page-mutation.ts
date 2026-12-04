import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { SLUG_PATTERN } from '@/features/content-model/utils';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import { PAGES_TEXT } from '../utils/pages-text';

export const createPageSchema = z.object({
    title: z.string().trim().min(1, PAGES_TEXT.create.titleRequired).max(200, PAGES_TEXT.create.titleTooLong),
    slug: z.string().trim().regex(SLUG_PATTERN, PAGES_TEXT.slug.invalid),
});

export type CreatePageInput = z.infer<typeof createPageSchema>;

/** A blank draft page in the default language; resolves with its id. */
export const useCreatePageMutation = () => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (input: CreatePageInput): Promise<string> =>
            unwrap(await api.POST('/api/pages', { body: createPageSchema.parse(input) })).id,
        meta: { inlineValidation: true },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.pages.list }),
    });
};
