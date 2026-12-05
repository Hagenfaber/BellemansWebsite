import type { FieldDefinition } from '@/features/content-model/types';
import type { Values, ValuesPath } from '../types';
import { groupFields } from '../utils/field-groups';
import { CollapsedFieldGroup } from './collapsed-field-group';
import { FieldRow } from './field-row';

type FieldsFormProps = {
    fields: readonly FieldDefinition[];
    values: Values;
    /** Where the values live in the document, for edits. */
    path: ValuesPath;
    /** Where the values live in validation paths, e.g. `sections[2].values`. */
    issuePath: string;
};

/** The form of a values object, generated from the schema's fields in their order. */
export const FieldsForm = ({ fields, values, path, issuePath }: FieldsFormProps) => (
    <div className="grid grid-cols-1 gap-5">
        {groupFields(fields).map((group) =>
            group.kind === 'collapsed' ? (
                <CollapsedFieldGroup
                    key={group.id}
                    label={group.label}
                    fields={group.fields}
                    values={values}
                    path={path}
                    issuePath={issuePath}
                />
            ) : (
                group.fields.map((field) => (
                    <FieldRow key={field.name} field={field} values={values} path={path} issuePath={issuePath} />
                ))
            ),
        )}
    </div>
);
