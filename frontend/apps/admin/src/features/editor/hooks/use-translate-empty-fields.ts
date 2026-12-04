import { toast } from 'sonner';
import { useTranslateMutation } from '../api/use-translate-mutation';
import { useEditorContext } from '../context/editor-context';
import { EDITOR_TEXT } from '../utils/editor-text';
import { describeTranslationFailure } from '../utils/translation-failure';
import { jobsOfFormat, type TranslationFormat, type TranslationJob, toValueChanges } from '../utils/translation-jobs';

const FORMATS: readonly TranslationFormat[] = ['text', 'markdown'];

type UseTranslateEmptyFieldsReturn = {
    available: boolean;
    isPending: boolean;
    run: () => Promise<void>;
};

/**
 * "Vertaal lege velden": every translatable value still empty in the target language, translated
 * from the default language in one request per format, applied as one undo step.
 */
export const useTranslateEmptyFields = (collectJobs: () => TranslationJob[]): UseTranslateEmptyFieldsReturn => {
    const { languages, machineTranslation, dispatch } = useEditorContext();
    const mutation = useTranslateMutation();
    const target = languages.targetLanguage;

    const translateFormat = async (jobs: TranslationJob[], format: TranslationFormat, targetLanguage: string) => {
        const batch = jobsOfFormat(jobs, format);
        if (batch.length === 0) {
            return [];
        }

        const texts = await mutation.mutateAsync({
            sourceLanguage: languages.defaultLanguage,
            targetLanguage,
            format,
            texts: batch.map(({ job }) => job.source),
        });
        return toValueChanges(
            batch.map(({ job }) => job),
            texts,
            targetLanguage,
        );
    };

    const run = async () => {
        const jobs = collectJobs();
        if (!target || jobs.length === 0) {
            toast.info(EDITOR_TEXT.translate.nothing);
            return;
        }

        try {
            const changes = (await Promise.all(FORMATS.map((format) => translateFormat(jobs, format, target)))).flat();
            dispatch({ type: 'setValues', changes });
            toast.success(EDITOR_TEXT.translate.done(changes.length), { description: EDITOR_TEXT.translate.notice });
        } catch (error) {
            toast.error(describeTranslationFailure(error));
        }
    };

    return { available: machineTranslation && target !== undefined, isPending: mutation.isPending, run };
};
