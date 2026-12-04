import type { FieldDefinition } from '@/features/content-model/types';
import type { Values } from '../types';
import { displayValue, type PageLabelLookup } from './display-value';
import { EDITOR_TEXT } from './editor-text';
import { languageMap } from './field-values';
import { listItems } from './list-ops';

/** One changed value, readable: where it is, which language, and the text before and after. */
export type FieldChange = {
    /** "Titel" or "Kaart 2 · Titel". */
    label: string;
    language?: string;
    before: string;
    after: string;
};

export type DiffContext = { pageLabel: PageLabelLookup; languages: readonly string[] };

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** The languages to compare: the known ones first, in order, then any other found in the values. */
const languagesOf = (field: FieldDefinition, before: Values, after: Values, known: readonly string[]): string[] => {
    const found = new Set([...Object.keys(languageMap(before, field)), ...Object.keys(languageMap(after, field))]);
    return [...known.filter((code) => found.has(code)), ...[...found].filter((code) => !known.includes(code))];
};

const valueChange = (field: FieldDefinition, label: string, before: unknown, after: unknown, context: DiffContext) => ({
    label,
    before: displayValue(field, before, context.pageLabel),
    after: displayValue(field, after, context.pageLabel),
});

const itemLabel = (field: FieldDefinition, number: number): string =>
    EDITOR_TEXT.list.item(field.itemLabel ?? field.label, number);

const listChanges = (field: FieldDefinition, before: Values, after: Values, context: DiffContext, prefix: string) => {
    const old = listItems(before, field.name);
    const current = listItems(after, field.name);
    const changes: FieldChange[] = [];
    current.forEach((item, index) => {
        const label = `${prefix}${itemLabel(field, index + 1)}`;
        const previous = old.find((candidate) => candidate.id === item.id);
        if (!previous) {
            changes.push({ label, before: EDITOR_TEXT.fields.emptyValue, after: EDITOR_TEXT.diff.added });
            return;
        }

        changes.push(...diffValues(field.fields, previous.values, item.values, context, `${label} · `));
    });
    const removedCount = old.filter((candidate) => !current.some((other) => other.id === candidate.id)).length;
    if (removedCount > 0) {
        const label = `${prefix}${field.itemLabel ?? field.label}`;
        changes.push({ label, before: EDITOR_TEXT.diff.removed, after: EDITOR_TEXT.diff.items(removedCount) });
    }

    if (
        changes.length === 0 &&
        !same(
            old.map((item) => item.id),
            current.map((item) => item.id),
        )
    ) {
        changes.push({
            label: `${prefix}${field.label}`,
            before: EDITOR_TEXT.diff.changed,
            after: EDITOR_TEXT.diff.reordered,
        });
    }

    return changes;
};

const fieldChanges = (field: FieldDefinition, before: Values, after: Values, context: DiffContext, prefix: string) => {
    const label = `${prefix}${field.label}`;
    if (field.kind === 'list') {
        return listChanges(field, before, after, context, prefix);
    }

    if (!field.translatable) {
        const changed = !same(before[field.name], after[field.name]);
        return changed ? [valueChange(field, label, before[field.name], after[field.name], context)] : [];
    }

    const old = languageMap(before, field);
    const current = languageMap(after, field);
    return languagesOf(field, before, after, context.languages)
        .filter((language) => !same(old[language], current[language]))
        .map((language) => ({ ...valueChange(field, label, old[language], current[language], context), language }));
};

/** Every changed value between two values objects, field by field and language by language. */
export const diffValues = (
    fields: readonly FieldDefinition[],
    before: Values,
    after: Values,
    context: DiffContext,
    prefix = '',
): FieldChange[] => fields.flatMap((field) => fieldChanges(field, before, after, context, prefix));
