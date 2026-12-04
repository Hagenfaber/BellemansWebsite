import { toast } from 'sonner';
import { isValidationError } from '@/lib/api/problem-details';
import { useUpdateLanguageMutation } from '../api/use-update-language-mutation';
import type { Language } from '../types';
import { describeLanguageError } from '../utils/language-errors';
import { LANGUAGES_TEXT } from '../utils/languages-text';

type UsePublishToggleReturn = {
    toggle: (isPublished: boolean) => void;
    isPending: boolean;
};

/** Publishes or unpublishes a language, keeping its name, and says what happened. */
export const usePublishToggle = (language: Language): UsePublishToggleReturn => {
    const mutation = useUpdateLanguageMutation();

    const toggle = (isPublished: boolean) =>
        mutation.mutate(
            { code: language.code, name: language.name, isPublished },
            {
                onSuccess: () => {
                    const text = LANGUAGES_TEXT.publish;
                    toast.success(isPublished ? text.published(language.name) : text.unpublished(language.name));
                },
                onError: (error) => {
                    if (isValidationError(error)) {
                        toast.error(describeLanguageError(error));
                    }
                },
            },
        );

    return { toggle, isPending: mutation.isPending };
};
