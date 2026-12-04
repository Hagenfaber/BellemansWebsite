import type { FieldDefinition } from '@/features/content-model/types';
import { EDITOR_TEXT } from './editor-text';

const isObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

/** A page's title for a page link; unknown pages show their id. */
export type PageLabelLookup = (pageId: string) => string | undefined;

const describeLink = (value: Record<string, unknown>, pageLabel: PageLabelLookup): string => {
    const label = typeof value.label === 'string' ? value.label : '';
    const target = isObject(value.target) ? value.target : {};
    const destination =
        target.kind === 'page' ? (pageLabel(String(target.pageId)) ?? String(target.pageId)) : String(target.url ?? '');
    return `${label} → ${destination}`;
};

const optionLabel = (field: FieldDefinition, value: unknown): string =>
    field.options.find((option) => option.value === value)?.label ?? String(value);

/** A value as one readable line, for the diff and summaries. Empty values show a dash. */
export const displayValue = (field: FieldDefinition, value: unknown, pageLabel: PageLabelLookup): string => {
    if (value === undefined || value === null || value === '') {
        return EDITOR_TEXT.fields.emptyValue;
    }

    switch (field.kind) {
        case 'image':
            return EDITOR_TEXT.diff.image(isObject(value) && typeof value.alt === 'string' ? value.alt : '');
        case 'video':
            return EDITOR_TEXT.diff.video;
        case 'link':
            return isObject(value) ? describeLink(value, pageLabel) : String(value);
        case 'boolean':
            return value === true ? EDITOR_TEXT.diff.yes : EDITOR_TEXT.diff.no;
        case 'select':
        case 'icon':
            return optionLabel(field, value);
        case 'list':
            return EDITOR_TEXT.diff.items(Array.isArray(value) ? value.length : 0);
        default:
            return String(value);
    }
};
