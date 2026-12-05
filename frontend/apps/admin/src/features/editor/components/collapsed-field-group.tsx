import { ChevronDown, ChevronRight } from 'lucide-react';
import { useId, useState } from 'react';
import type { FieldDefinition } from '@/features/content-model/types';
import { useEditorContext } from '../context/editor-context';
import type { Values, ValuesPath } from '../types';
import { fieldPath, issuesAt } from '../utils/issue-paths';
import { FieldRow } from './field-row';

type CollapsedFieldGroupProps = {
    label: string;
    fields: readonly FieldDefinition[];
    values: Values;
    path: ValuesPath;
    issuePath: string;
};

/** Related fields folded away (e.g. form error messages); opens by itself when one of them has findings. */
export const CollapsedFieldGroup = ({ label, fields, values, path, issuePath }: CollapsedFieldGroupProps) => {
    const { issues } = useEditorContext();
    const id = useId();
    const flagged = fields.some((field) => issuesAt(issues, fieldPath(issuePath, field.name)).length > 0);
    const [open, setOpen] = useState(false);
    const expanded = open || flagged;
    const Chevron = expanded ? ChevronDown : ChevronRight;

    return (
        <div className="rounded-lg border border-dashed border-primary/20">
            <button
                type="button"
                aria-expanded={expanded}
                aria-controls={id}
                onClick={() => setOpen(!expanded)}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                <Chevron className="size-4" aria-hidden="true" />
                {label}
                <span className="font-normal text-muted-foreground">({fields.length})</span>
            </button>
            {expanded && (
                <div id={id} className="grid grid-cols-1 gap-5 border-t border-primary/10 p-3">
                    {fields.map((field) => (
                        <FieldRow key={field.name} field={field} values={values} path={path} issuePath={issuePath} />
                    ))}
                </div>
            )}
        </div>
    );
};
