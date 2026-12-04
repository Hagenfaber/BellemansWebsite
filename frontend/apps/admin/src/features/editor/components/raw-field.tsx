import { useId } from 'react';
import type { FieldDefinition } from '@/features/content-model/types';
import { useEditorContext } from '../context/editor-context';
import { useValueChange } from '../hooks/use-value-change';
import type { Values, ValuesPath } from '../types';
import { EDITOR_TEXT } from '../utils/editor-text';
import { fieldPath, hasErrors, issuesAt } from '../utils/issue-paths';
import { FieldControl } from './field-control';
import { FieldIssues } from './field-issues';
import { FieldLabel } from './field-label';

type RawFieldProps = {
    field: FieldDefinition;
    values: Values;
    path: ValuesPath;
    issuePath: string;
};

/** A field that is the same in every language: a choice, a switch, an icon or a video. */
export const RawField = ({ field, values, path, issuePath }: RawFieldProps) => {
    const { languages, issues } = useEditorContext();
    const id = useId();
    const onChange = useValueChange(field, path, languages.defaultLanguage);
    const fieldIssues = issuesAt(issues, fieldPath(issuePath, field.name));

    return (
        <div className="grid gap-1.5">
            <FieldLabel id={`${id}-label`} field={field} htmlFor={id} />
            <FieldControl
                id={id}
                field={field}
                language={languages.defaultLanguage}
                value={values[field.name]}
                onChange={onChange}
                invalid={hasErrors(fieldIssues)}
                describedBy={`${id}-issues ${id}-scope`}
            />
            <FieldIssues id={`${id}-issues`} issues={fieldIssues} />
            {languages.targetLanguage && (
                <p id={`${id}-scope`} className="text-xs text-muted-foreground">
                    {EDITOR_TEXT.fields.notTranslatable}
                </p>
            )}
        </div>
    );
};
