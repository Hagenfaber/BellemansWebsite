import type { FieldDefinition } from '@/features/content-model/types';

/** Fields without a `group` land here. */
export const DEFAULT_GROUP = 'general';

export type FieldTab = { group: string; fields: FieldDefinition[] };

/** The schema's `group`s in order of first appearance, each with its fields in schema order. */
export const tabGroups = (fields: readonly FieldDefinition[]): FieldTab[] => {
    const tabs: FieldTab[] = [];
    for (const field of fields) {
        const group = field.group ?? DEFAULT_GROUP;
        const tab = tabs.find((candidate) => candidate.group === group);
        if (tab) {
            tab.fields.push(field);
            continue;
        }

        tabs.push({ group, fields: [field] });
    }

    return tabs;
};

/** Only these groups' fields, in schema order: e.g. the theme screen shows `theme`. */
export const fieldsInGroups = (fields: readonly FieldDefinition[], groups: readonly string[]): FieldDefinition[] =>
    fields.filter((field) => groups.includes(field.group ?? DEFAULT_GROUP));

/** Every field outside these groups. */
export const fieldsOutsideGroups = (fields: readonly FieldDefinition[], groups: readonly string[]): FieldDefinition[] =>
    fields.filter((field) => !groups.includes(field.group ?? DEFAULT_GROUP));
