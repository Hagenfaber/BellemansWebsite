import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { createPageSchema } from '@/features/pages/api';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { queryKeys } from '@/lib/query-keys';
import { BLOG_TEXT } from '../utils/blog-text';

/** A new post: the page fields (the page form's rules) plus its blog page and date. */
export const createPostSchema = createPageSchema.extend({
    parentId: z.string().min(1, BLOG_TEXT.form.blogRequired),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, BLOG_TEXT.form.dateRequired),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;

/** A blank draft post under a blog page, in the default language; resolves with its id. */
export const useCreatePostMutation = () => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (input: CreatePostInput): Promise<string> =>
            unwrap(await api.POST('/api/pages', { body: { ...createPostSchema.parse(input), kind: 'post' } })).id,
        meta: { inlineValidation: true },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.pages.list }),
    });
};
