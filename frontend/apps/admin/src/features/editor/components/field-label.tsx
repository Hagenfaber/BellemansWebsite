import type { FieldDefinition } from '@/features/content-model/types';
import { EDITOR_TEXT } from '../utils/editor-text';

type FieldLabelProps = {
    id: string;
    field: FieldDefinition;
    /** The control it labels; absent when the label names a group of controls. */
    htmlFor?: string;
};

/** A field's name, its required marker and the schema's help text. */
export const FieldLabel = ({ id, field, htmlFor }: FieldLabelProps) => {
    const Tag = htmlFor ? 'label' : 'span';

    return (
        <div className="space-y-0.5">
            <Tag id={id} htmlFor={htmlFor} className="text-sm font-medium text-primary">
                {field.label}
                {field.required && (
                    <span className="ml-1 text-destructive" title={EDITOR_TEXT.fields.required}>
                        *<span className="sr-only"> ({EDITOR_TEXT.fields.required})</span>
                    </span>
                )}
            </Tag>
            {field.help && <p className="text-xs text-muted-foreground">{field.help}</p>}
        </div>
    );
};
