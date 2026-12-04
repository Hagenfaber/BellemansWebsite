import { cn } from '@brickhouse/ui/utils';
import type { FieldDefinition } from '@/features/content-model/types';
import { isTextKind } from '@/features/content-model/utils';
import { useEditorContext } from '../context/editor-context';
import { useValueChange } from '../hooks/use-value-change';
import type { Values, ValuesPath } from '../types';
import { EDITOR_TEXT } from '../utils/editor-text';
import { isEmptyValue, readFieldValue } from '../utils/field-values';
import { fieldPath, hasErrors, issuesAt } from '../utils/issue-paths';
import { CharacterCount } from './character-count';
import { FieldControl } from './field-control';
import { FieldIssues } from './field-issues';
import { TranslateFieldButton } from './translate-field-button';

type LanguageCellProps = {
    baseId: string;
    field: FieldDefinition;
    values: Values;
    path: ValuesPath;
    issuePath: string;
    language: string;
};

/** One translatable field in one language: its control, count, findings and (in the target) "Vertaal". */
export const LanguageCell = ({ baseId, field, values, path, issuePath, language }: LanguageCellProps) => {
    const { languages, languageName, issues } = useEditorContext();
    const onChange = useValueChange(field, path, language);
    const id = `${baseId}-${language}`;
    const isDefault = language === languages.defaultLanguage;
    const value = readFieldValue(values, field, language);
    const sourceValue = isDefault ? undefined : readFieldValue(values, field, languages.defaultLanguage);
    const cellIssues = issuesAt(issues, fieldPath(issuePath, field.name, language));
    const showFallback = !isDefault && isEmptyValue(value);
    const textLength = isTextKind(field.kind) && typeof value === 'string' ? value.length : undefined;
    const describedBy = [
        `${id}-issues`,
        textLength === undefined ? '' : `${id}-count`,
        showFallback ? `${id}-fallback` : '',
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div
            className={cn(
                'grid min-w-0 content-start gap-1.5',
                !isDefault && 'lg:border-l lg:border-primary/10 lg:pl-4',
            )}
        >
            <div className="flex min-h-7 items-center justify-between gap-2">
                <label
                    id={`${id}-label`}
                    htmlFor={id}
                    className="text-xs font-medium uppercase tracking-wide text-primary/70"
                >
                    <span className="sr-only">{field.label}, </span>
                    {languageName(language)}
                    {isDefault && (
                        <span className="font-normal normal-case"> ({EDITOR_TEXT.fields.defaultLanguage})</span>
                    )}
                </label>
                {!isDefault && <TranslateFieldButton field={field} path={path} sourceValue={sourceValue} />}
            </div>
            <FieldControl
                id={id}
                field={field}
                language={language}
                value={value}
                onChange={onChange}
                invalid={hasErrors(cellIssues)}
                describedBy={describedBy}
                sourceValue={sourceValue}
            />
            <div className="flex flex-wrap items-start justify-between gap-2">
                <FieldIssues id={`${id}-issues`} issues={cellIssues} />
                {textLength !== undefined && field.maxLength !== undefined && (
                    <CharacterCount id={`${id}-count`} length={textLength} limit={field.maxLength} />
                )}
            </div>
            {showFallback && (
                <p id={`${id}-fallback`} className="text-xs text-muted-foreground">
                    {EDITOR_TEXT.fields.fallback(languageName(languages.defaultLanguage))}
                </p>
            )}
        </div>
    );
};
