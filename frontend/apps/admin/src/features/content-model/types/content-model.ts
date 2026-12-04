/** The field kinds of the section library (CONTRACT-v2 "Section library"). */
export const FIELD_KINDS = [
    'text',
    'longText',
    'markdown',
    'image',
    'video',
    'link',
    'icon',
    'select',
    'boolean',
    'color',
    'number',
    'list',
] as const;

export type FieldKind = (typeof FIELD_KINDS)[number];

export type FieldOption = { value: string; label: string };

/** A field as the admin uses it: the schema's optional flags resolved to their defaults. */
export type FieldDefinition = {
    name: string;
    kind: FieldKind;
    label: string;
    help?: string;
    required: boolean;
    translatable: boolean;
    /** Text kinds only: the schema's limit, else the kind's own. */
    maxLength?: number;
    options: FieldOption[];
    default?: unknown;
    minItems?: number;
    maxItems?: number;
    /** Number kind only. */
    min?: number;
    max?: number;
    step?: number;
    /** Splits a long form into tabs, e.g. `theme` or `organization` in the globals. */
    group?: string;
    itemLabel?: string;
    /** List kind only: the item's fields. */
    fields: FieldDefinition[];
};

export const SECTION_CATEGORIES = ['hero', 'content', 'media', 'conversion', 'contact', 'article'] as const;

export type SectionCategory = (typeof SECTION_CATEGORIES)[number];

export type SectionTypeDefinition = {
    type: string;
    label: string;
    description: string;
    category: SectionCategory;
    /** A lucide icon name (kebab-case). */
    icon: string;
    fields: FieldDefinition[];
};

export type ContentModel = {
    version: number;
    sectionTypes: SectionTypeDefinition[];
    globals: { fields: FieldDefinition[] };
};
