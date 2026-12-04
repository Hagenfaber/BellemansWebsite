import { toast } from 'sonner';
import { useServerErrors } from '@/components/form';
import type { FieldErrors } from '@/lib/api/problem-details';
import { useUpdateLanguageMutation } from '../api/use-update-language-mutation';
import type { Language } from '../types';
import type { RenameLanguageInput } from '../utils/language-schemas';
import { LANGUAGE_VALIDATION_MESSAGES, LANGUAGES_TEXT } from '../utils/languages-text';

type UseRenameLanguageReturn = {
    submit: (input: RenameLanguageInput) => Promise<void>;
    serverErrors: FieldErrors;
    clearServerErrors: () => void;
};

/** Renames a language and keeps its published state, which the API wants with every update. */
export const useRenameLanguage = (language: Language, onRenamed: () => void): UseRenameLanguageReturn => {
    const mutation = useUpdateLanguageMutation();
    const server = useServerErrors(LANGUAGE_VALIDATION_MESSAGES);

    const submit = async ({ name }: RenameLanguageInput) => {
        server.clear();
        try {
            const renamed = await mutation.mutateAsync({
                code: language.code,
                name,
                isPublished: language.isPublished,
            });
            toast.success(LANGUAGES_TEXT.rename.renamed(renamed.name));
            onRenamed();
        } catch (error) {
            server.capture(error);
        }
    };

    return { submit, serverErrors: server.errors, clearServerErrors: server.clear };
};
