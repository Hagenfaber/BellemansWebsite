import type { FieldDefinition } from '@/features/content-model/types';
import type { LanguageMap, Values } from '../types';

const isObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

/** Nothing worth keeping: an empty string, null or undefined. Falls back to the default language. */
export const isEmptyValue = (value: unknown): boolean => value === undefined || value === null || value === '';

/** A translatable field's language map (empty when the value is missing or malformed). */
export const languageMap = (values: Values, field: FieldDefinition): LanguageMap => {
    const value = values[field.name];
    return isObject(value) ? value : {};
};

/**
 * The value as stored: for a translatable field the value in `language`, else the raw value (the
 * language is ignored).
 */
export const readFieldValue = (values: Values, field: FieldDefinition, language: string): unknown => {
    if (!field.translatable) {
        return values[field.name];
    }

    return languageMap(values, field)[language];
};

const withoutKey = (record: Record<string, unknown>, key: string): Record<string, unknown> => {
    const { [key]: _removed, ...rest } = record;
    return rest;
};

/**
 * Sets a field's value. A translatable field changes in `language` only; an empty value removes that
 * language, so the site falls back to the default language. An empty raw value removes the field.
 */
export const writeFieldValue = (values: Values, field: FieldDefinition, language: string, value: unknown): Values => {
    if (!field.translatable) {
        return isEmptyValue(value) ? withoutKey(values, field.name) : { ...values, [field.name]: value };
    }

    const current = languageMap(values, field);
    const next = isEmptyValue(value) ? withoutKey(current, language) : { ...current, [language]: value };
    if (Object.keys(next).length === 0) {
        return withoutKey(values, field.name);
    }

    return { ...values, [field.name]: next };
};

/** What the website shows in `language`: its own value, else the default language's. */
export const effectiveFieldValue = (
    values: Values,
    field: FieldDefinition,
    language: string,
    defaultLanguage: string,
): unknown => {
    const own = readFieldValue(values, field, language);
    if (!isEmptyValue(own) || !field.translatable) {
        return own;
    }

    return readFieldValue(values, field, defaultLanguage);
};
