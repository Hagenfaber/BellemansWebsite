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

/** How the SEO analysis reads a field: as a heading of that level, or not at all. */
export const SEO_ROLES = ['h1', 'h2', 'h3', 'ignore'] as const;

export type SeoRole = (typeof SEO_ROLES)[number];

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
    /** The SEO analysis reads the text as this heading, or skips it (`ignore`); unset: body text. */
    seoRole?: SeoRole;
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
    /** Left out of the SEO analysis entirely (e.g. a contact form). */
    excludeFromSeoAnalysis: boolean;
    fields: FieldDefinition[];
};

export type ContentModel = {
    version: number;
    sectionTypes: SectionTypeDefinition[];
    globals: { fields: FieldDefinition[] };
};
