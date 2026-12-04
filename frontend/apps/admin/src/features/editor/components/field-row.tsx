import type { FieldDefinition } from '@/features/content-model/types';
import type { Values, ValuesPath } from '../types';
import { ListField } from './list-field';
import { RawField } from './raw-field';
import { TranslatableField } from './translatable-field';

type FieldRowProps = {
    field: FieldDefinition;
    values: Values;
    path: ValuesPath;
    issuePath: string;
};

const FieldLayout = (props: FieldRowProps) => {
    if (props.field.kind === 'list') {
        return <ListField {...props} />;
    }

    if (props.field.translatable) {
        return <TranslatableField {...props} />;
    }

    return <RawField {...props} />;
};

/**
 * A field laid out for its kind: a list, a field per language, or one value for all languages. The
 * `data-field` marker lets a click in the preview find the field.
 */
export const FieldRow = (props: FieldRowProps) => (
    <div data-field={props.field.name}>
        <FieldLayout {...props} />
    </div>
);
