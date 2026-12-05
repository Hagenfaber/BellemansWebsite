import { useNavigate } from '@tanstack/react-router';
import { useServerErrors } from '@/components/form';
import type { FieldErrors, ValidationMessages } from '@/lib/api/problem-details';
import { type CreatePageInput, useCreatePageMutation } from '../api/use-create-page-mutation';
import { PAGES_TEXT } from '../utils/pages-text';

/** The create-page refusals in the app's words, per field; the new-post form uses them too. */
export const CREATE_PAGE_MESSAGES: ValidationMessages = {
    'Page.TitleRequired': { field: 'title', message: PAGES_TEXT.create.titleRequired },
    'Page.TitleTooLong': { field: 'title', message: PAGES_TEXT.create.titleTooLong },
    'slug.invalid': { field: 'slug', message: PAGES_TEXT.slug.invalid },
    'slug.duplicate': { field: 'slug', message: PAGES_TEXT.slug.duplicate },
    'slug.reservedLanguageCode': { field: 'slug', message: PAGES_TEXT.slug.languageCode },
    'slug.required': { field: 'slug', message: PAGES_TEXT.slug.empty },
};

type UseCreatePageReturn = {
    submit: (input: CreatePageInput) => Promise<void>;
    serverErrors: FieldErrors;
    clearServerErrors: () => void;
};

/** Creates the page and opens it in the builder; a refused slug shows on the field. */
export const useCreatePage = (): UseCreatePageReturn => {
    const mutation = useCreatePageMutation();
    const server = useServerErrors(CREATE_PAGE_MESSAGES);
    const navigate = useNavigate();

    const submit = async (input: CreatePageInput) => {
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
