import { Button } from '@brickhouse/ui/ui/button';
import { Languages } from 'lucide-react';
import type { FieldDefinition } from '@/features/content-model/types';
import { useEditorContext } from '../context/editor-context';
import { useFieldTranslation } from '../hooks/use-field-translation';
import type { ValuesPath } from '../types';
import { EDITOR_TEXT } from '../utils/editor-text';

type TranslateFieldButtonProps = {
    field: FieldDefinition;
    path: ValuesPath;
    sourceValue: unknown;
};

/** "Vertaal": only when DeepL is configured and the default language has text to translate. */
export const TranslateFieldButton = ({ field, path, sourceValue }: TranslateFieldButtonProps) => {
    const { languages, languageName } = useEditorContext();
    const { available, isPending, translate } = useFieldTranslation({ field, path, sourceValue });
    if (!available || !languages.targetLanguage) {
        return null;
    }

    return (
        <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={translate}
            disabled={isPending}
            aria-label={EDITOR_TEXT.translate.fieldLabel(field.label, languageName(languages.targetLanguage))}
        >
            <Languages aria-hidden="true" />
            {isPending ? EDITOR_TEXT.translate.busy : EDITOR_TEXT.translate.field}
        </Button>
    );
};
