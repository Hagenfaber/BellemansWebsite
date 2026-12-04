import type { FieldDefinition } from '@/features/content-model/types';
import type { Values, ValuesPath } from '../types';
import { RawField } from './raw-field';
import { TranslatableField } from './translatable-field';

type ItemFieldsProps = {
    fields: readonly FieldDefinition[];
    values: Values;
    path: ValuesPath;
    issuePath: string;
};

/** The fields of one list item. Lists cannot nest, so every field here is a plain one. */
export const ItemFields = ({ fields, values, path, issuePath }: ItemFieldsProps) => (
    <div className="grid gap-4">
        {fields.map((field) =>
            field.translatable ? (
                <TranslatableField key={field.name} field={field} values={values} path={path} issuePath={issuePath} />
            ) : (
                <RawField key={field.name} field={field} values={values} path={path} issuePath={issuePath} />
            ),
        )}
    </div>
);
