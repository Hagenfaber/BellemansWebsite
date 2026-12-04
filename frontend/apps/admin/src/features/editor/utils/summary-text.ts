import type { FieldDefinition } from '@/features/content-model/types';
import { isTextKind } from '@/features/content-model/utils';
import type { Values } from '../types';
import { readFieldValue } from './field-values';

const SUMMARY_LENGTH = 80;

/** Markdown marks and line breaks make a poor one-line summary. */
const plain = (text: string): string =>
    text
        .replace(/[*_#>`[\]]/g, '')
        .replace(/\(https?:[^)]*\)/g, '')
        .replace(/\s+/g, ' ')
        .trim();

const truncate = (text: string): string =>
    text.length > SUMMARY_LENGTH ? `${text.slice(0, SUMMARY_LENGTH - 1).trimEnd()}…` : text;

/** The first filled text of a values object in the default language: what a collapsed card shows. */
export const summaryText = (fields: readonly FieldDefinition[], values: Values, defaultLanguage: string): string => {
    for (const field of fields) {
        if (!isTextKind(field.kind)) {
            continue;
        }

        const value = readFieldValue(values, field, defaultLanguage);
        if (typeof value === 'string' && plain(value)) {
            return truncate(plain(value));
        }
    }

    return '';
};
