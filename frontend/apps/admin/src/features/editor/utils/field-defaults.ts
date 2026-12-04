import type { FieldDefinition, SectionTypeDefinition } from '@/features/content-model/types';
import type { ListItem, Section, Values } from '../types';

/** Makes new ids; tests pass a deterministic one. */
export type IdFactory = () => string;

export const randomId: IdFactory = () => crypto.randomUUID();

const firstOption = (field: FieldDefinition): string | undefined => field.options[0]?.value;

/** A select or icon value: the schema's default, else the first option when a value is required. */
const choiceDefault = (field: FieldDefinition): unknown => {
    if (typeof field.default === 'string') {
        return field.default;
    }

    return field.required ? firstOption(field) : undefined;
};

/** A translatable default only exists as a string; it is the default language's value. */
const translatableDefault = (field: FieldDefinition, defaultLanguage: string): unknown => {
    if (typeof field.default !== 'string' || field.default === '') {
        return undefined;
    }

    return { [defaultLanguage]: field.default };
};

/** A field's starting value; undefined means "no value" and leaves the key out. */
export const defaultFieldValue = (field: FieldDefinition, defaultLanguage: string, newId: IdFactory): unknown => {
    switch (field.kind) {
        case 'list':
            return Array.from({ length: field.minItems ?? 0 }, () => newListItem(field, defaultLanguage, newId));
        case 'boolean':
            return field.default === true;
        case 'select':
        case 'icon':
            return choiceDefault(field);
        case 'image':
        case 'video':
        case 'link':
            return undefined;
        default:
            return field.translatable ? translatableDefault(field, defaultLanguage) : field.default;
    }
};

export const defaultValues = (
    fields: readonly FieldDefinition[],
    defaultLanguage: string,
    newId: IdFactory,
): Values => {
    const values: Values = {};
    for (const field of fields) {
        const value = defaultFieldValue(field, defaultLanguage, newId);
        if (value !== undefined) {
            values[field.name] = value;
        }
    }

    return values;
};

export const newListItem = (listField: FieldDefinition, defaultLanguage: string, newId: IdFactory): ListItem => ({
    id: newId(),
    values: defaultValues(listField.fields, defaultLanguage, newId),
});

export const newSection = (type: SectionTypeDefinition, defaultLanguage: string, newId: IdFactory): Section => ({
    id: newId(),
    type: type.type,
    hidden: false,
    values: defaultValues(type.fields, defaultLanguage, newId),
});

/** A copy with fresh ids for the section and every list item in it. */
export const cloneSection = (section: Section, newId: IdFactory): Section => ({
    ...section,
    id: newId(),
    values: Object.fromEntries(
        Object.entries(section.values).map(([name, value]) => [name, cloneListValue(value, newId)]),
    ),
});

const cloneListValue = (value: unknown, newId: IdFactory): unknown => {
    if (!Array.isArray(value)) {
        return value;
    }

    return value.map((item: ListItem) => ({ ...item, id: newId() }));
};
