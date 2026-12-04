import { toast } from 'sonner';
import type { FieldDefinition } from '@/features/content-model/types';
import { useTranslateMutation } from '../api/use-translate-mutation';
import { useEditorContext } from '../context/editor-context';
import type { ValuesPath } from '../types';
import { describeTranslationFailure } from '../utils/translation-failure';
import { jobForValue } from '../utils/translation-jobs';

type UseFieldTranslationOptions = {
    field: FieldDefinition;
    path: ValuesPath;
    /** The default language's value: the source of the translation. */
    sourceValue: unknown;
};

type UseFieldTranslationReturn = {
    /** Machine translation is configured and there is something to translate. */
    available: boolean;
    isPending: boolean;
    translate: () => void;
};

/** "Vertaal" for one field: the default language's text, through DeepL, into the target language. */
export const useFieldTranslation = ({
    field,
    path,
    sourceValue,
}: UseFieldTranslationOptions): UseFieldTranslationReturn => {
    const { languages, machineTranslation, dispatch } = useEditorContext();
    const mutation = useTranslateMutation();
    const target = languages.targetLanguage;
    const job = jobForValue(field, path, sourceValue);

    const translate = () => {
        if (!job || !target) {
            return;
        }

        mutation.mutate(
            {
                sourceLanguage: languages.defaultLanguage,
                targetLanguage: target,
                format: job.format,
                texts: [job.source],
            },
            {
                onError: (error) => toast.error(describeTranslationFailure(error)),
                onSuccess: ([translated]) => {
                    if (translated !== undefined) {
                        dispatch({ type: 'setValue', path, field, language: target, value: job.toValue(translated) });
                    }
                },
            },
        );
    };

    return {
        available: machineTranslation && job !== undefined && target !== undefined,
        isPending: mutation.isPending,
        translate,
    };
};
