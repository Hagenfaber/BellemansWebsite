import type { FieldErrors } from '@/lib/api/problem-details';
import type { TemplateDraft } from '../types';
import { CONTACT_EMAILS_TEXT } from './contact-emails-text';
import { placeholderToken } from './insert-at-cursor';

/** The Admin API's placeholder syntax: anything between double braces, whitespace inside allowed. */
const PLACEHOLDER_PATTERN = /\{\{([^{}]*)\}\}/g;

/** The placeholders in `text`, as written, that are not one of `known`; each once, in order. */
export const unknownPlaceholders = (text: string, known: readonly string[]): string[] => {
    const unknown = [...text.matchAll(PLACEHOLDER_PATTERN)]
        .filter((match) => !known.includes((match[1] ?? '').trim()))
        .map((match) => match[0]);
    return [...new Set(unknown)];
};

/**
 * An error per field that uses a placeholder the API does not know, naming it, while typing: the same
 * check the API makes on save and preview, in the admin's own words.
 */
export const placeholderErrors = (
    { subject, html }: Pick<TemplateDraft, 'subject' | 'html'>,
    known: readonly string[],
): FieldErrors => {
    const names = known.map((placeholder) => placeholderToken(placeholder).slice(2, -2).trim());
    const errors: FieldErrors = {};
    for (const [field, text] of [
        ['subject', subject],
        ['html', html],
    ] as const) {
        const unknown = unknownPlaceholders(text, names);
        if (unknown.length > 0) {
            errors[field] = CONTACT_EMAILS_TEXT.editor.placeholderUnknown(unknown, names.map(placeholderToken));
        }
    }
    return errors;
};
