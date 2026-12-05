import { useNavigate } from '@tanstack/react-router';
import { useServerErrors } from '@/components/form';
import { CREATE_PAGE_MESSAGES } from '@/features/pages/hooks';
import { PAGES_TEXT } from '@/features/pages/utils';
import type { FieldErrors, ValidationMessages } from '@/lib/api/problem-details';
import { type CreatePostInput, useCreatePostMutation } from '../api/use-create-post-mutation';
import { BLOG_TEXT } from '../utils/blog-text';

/** The page form's messages; a taken slug only clashes with the other posts of the blog page. */
const CREATE_POST_MESSAGES: ValidationMessages = {
    ...CREATE_PAGE_MESSAGES,
    'slug.duplicate': { field: 'slug', message: PAGES_TEXT.slug.duplicatePost },
    'Page.BlogPageInvalid': { field: 'parentId', message: BLOG_TEXT.form.blogInvalid },
    'post.dateRequired': { field: 'date', message: BLOG_TEXT.form.dateRequired },
};

type UseCreatePostReturn = {
    submit: (input: CreatePostInput) => Promise<void>;
    serverErrors: FieldErrors;
    clearServerErrors: () => void;
};

/** Creates the post and opens it in the page editor; a refused slug, blog page or date shows on its field. */
export const useCreatePost = (): UseCreatePostReturn => {
    const mutation = useCreatePostMutation();
    const server = useServerErrors(CREATE_POST_MESSAGES);
    const navigate = useNavigate();

    const submit = async (input: CreatePostInput) => {
        server.clear();
        try {
            const pageId = await mutation.mutateAsync(input);
            await navigate({ to: '/pages/$pageId', params: { pageId } });
        } catch (error) {
            server.capture(error);
        }
    };

    return { submit, serverErrors: server.errors, clearServerErrors: server.clear };
};
