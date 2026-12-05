import { cn } from '@brickhouse/ui/utils';
import { useId } from 'react';
import type { FieldDefinition } from '@/features/content-model/types';
import { useEditorContext } from '../context/editor-context';
import type { Values, ValuesPath } from '../types';
import { FieldLabel } from './field-label';
import { LanguageCell } from './language-cell';

type TranslatableFieldProps = {
    field: FieldDefinition;
    values: Values;
    path: ValuesPath;
    issuePath: string;
};

/** A translatable field: the default language and the target language side by side. */
export const TranslatableField = ({ field, values, path, issuePath }: TranslatableFieldProps) => {
    const { languages } = useEditorContext();
    const baseId = useId();
    const shown = languages.targetLanguage
        ? [languages.defaultLanguage, languages.targetLanguage]
        : [languages.defaultLanguage];

    return (
        <div role="group" aria-labelledby={`${baseId}-name`} className="grid grid-cols-1 gap-2">
            <FieldLabel id={`${baseId}-name`} field={field} />
            <div className={cn('grid grid-cols-1 gap-4', shown.length > 1 && 'lg:grid-cols-2')}>
                {shown.map((language) => (
                    <LanguageCell
                        key={language}
                        baseId={baseId}
                        field={field}
                        values={values}
                        path={path}
                        issuePath={issuePath}
                        language={language}
                    />
                ))}
            </div>
        </div>
    );
};
