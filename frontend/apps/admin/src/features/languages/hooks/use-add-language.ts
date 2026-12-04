import { toast } from 'sonner';
import { useServerErrors } from '@/components/form';
import type { FieldErrors } from '@/lib/api/problem-details';
import { useCreateLanguageMutation } from '../api/use-create-language-mutation';
import type { CreateLanguageInput } from '../utils/language-schemas';
import { LANGUAGE_VALIDATION_MESSAGES, LANGUAGES_TEXT } from '../utils/languages-text';

type UseAddLanguageReturn = {
    submit: (input: CreateLanguageInput) => Promise<void>;
    serverErrors: FieldErrors;
    clearServerErrors: () => void;
};

/** Adds a language; on success toasts and calls `onAdded`, on a 400/409 keeps the form open with the errors. */
export const useAddLanguage = (onAdded: () => void): UseAddLanguageReturn => {
    const mutation = useCreateLanguageMutation();
    const server = useServerErrors(LANGUAGE_VALIDATION_MESSAGES);

    const submit = async (input: CreateLanguageInput) => {
        server.clear();
        try {
            const language = await mutation.mutateAsync(input);
            toast.success(LANGUAGES_TEXT.add.added(language.name));
            onAdded();
        } catch (error) {
            server.capture(error);
        }
    };

    return { submit, serverErrors: server.errors, clearServerErrors: server.clear };
};
