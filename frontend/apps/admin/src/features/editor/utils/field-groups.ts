import type { FieldDefinition } from '@/features/content-model/types';

/** A naming convention that folds related fields away, so long forms stay usable. */
export type GroupRule = { id: string; label: string; matches: (name: string) => boolean };

const GROUP_RULES: readonly GroupRule[] = [
    { id: 'errors', label: 'Foutmeldingen', matches: (name) => name.endsWith('Error') },
];

export type FieldGroup =
    | { kind: 'fields'; fields: FieldDefinition[] }
    | { kind: 'collapsed'; id: string; label: string; fields: FieldDefinition[] };

/** The rule a field falls under, if that rule gathers at least two fields (a group of one helps nobody). */
const activeRule = (field: FieldDefinition, fields: readonly FieldDefinition[], rules: readonly GroupRule[]) => {
    const rule = rules.find((candidate) => candidate.matches(field.name));
    if (!rule) {
        return undefined;
    }

    return fields.filter((other) => rule.matches(other.name)).length > 1 ? rule : undefined;
};

/**
 * The fields in schema order, with every field a rule matches gathered into one collapsed group at the
 * place of its first member. The schema still decides which fields exist and their order.
 */
export const groupFields = (
    fields: readonly FieldDefinition[],
    rules: readonly GroupRule[] = GROUP_RULES,
): FieldGroup[] => {
    const groups: FieldGroup[] = [];
    for (const field of fields) {
        const rule = activeRule(field, fields, rules);
        if (rule) {
            const seen = groups.some((group) => group.kind === 'collapsed' && group.id === rule.id);
            if (!seen) {
                const members = fields.filter((other) => rule.matches(other.name));
                groups.push({ kind: 'collapsed', id: rule.id, label: rule.label, fields: members });
            }

            continue;
        }

        const last = groups.at(-1);
        if (last?.kind === 'fields') {
            last.fields.push(field);
            continue;
        }

        groups.push({ kind: 'fields', fields: [field] });
    }

    return groups;
};
