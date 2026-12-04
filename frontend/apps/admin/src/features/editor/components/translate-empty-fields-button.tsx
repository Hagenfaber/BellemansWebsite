import { Button } from '@brickhouse/ui/ui/button';
import { Languages } from 'lucide-react';
import { useTranslateEmptyFields } from '../hooks/use-translate-empty-fields';
import { EDITOR_TEXT } from '../utils/editor-text';
import type { TranslationJob } from '../utils/translation-jobs';

type TranslateEmptyFieldsButtonProps = {
    collectJobs: () => TranslationJob[];
};

/** Only shown when DeepL is configured and a target language is open. */
export const TranslateEmptyFieldsButton = ({ collectJobs }: TranslateEmptyFieldsButtonProps) => {
    const { available, isPending, run } = useTranslateEmptyFields(collectJobs);
    if (!available) {
        return null;
    }

    return (
        <Button type="button" variant="outline" size="sm" onClick={() => void run()} disabled={isPending}>
            <Languages aria-hidden="true" />
            {isPending ? EDITOR_TEXT.translate.busy : EDITOR_TEXT.translate.emptyFields}
        </Button>
    );
};
