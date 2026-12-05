import {
    type ContentModel,
    FIELD_KINDS,
    type FieldDefinition,
    type FieldKind,
    type FieldOption,
    SECTION_CATEGORIES,
    SEO_ROLES,
    type SectionCategory,
    type SectionTypeDefinition,
    type SeoRole,
} from '../types';
import { defaultTranslatable, isTextKind, textLimit } from './field-rules';

/** The content model's top level is not the documented format; the editor cannot work from it. */
export class ContentModelError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'ContentModelError';
    }
}

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

const asString = (value: unknown, fallback = ''): string => (typeof value === 'string' ? value : fallback);

const asNumber = (value: unknown): number | undefined => (typeof value === 'number' ? value : undefined);

const asArray = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

const asSeoRole = (value: unknown): SeoRole | undefined =>
    SEO_ROLES.includes(value as SeoRole) ? (value as SeoRole) : undefined;

const isFieldKind = (kind: unknown): kind is FieldKind => FIELD_KINDS.includes(kind as FieldKind);

/** Options are `{ value, label }`; a bare string (as icon lists may use) becomes its own label. */
const parseOption = (raw: unknown): FieldOption | undefined => {
    if (typeof raw === 'string') {
        return { value: raw, label: raw };
    }

    if (!isObject(raw) || typeof raw.value !== 'string') {
        return undefined;
    }

    return { value: raw.value, label: asString(raw.label, raw.value) };
};

const parseOptions = (raw: unknown): FieldOption[] =>
    asArray(raw)
        .map(parseOption)
        .filter((option): option is FieldOption => option !== undefined);

/** Lists cannot nest, so an item field is parsed without its own `fields`. */
const parseField = (raw: unknown, allowList: boolean): FieldDefinition | undefined => {
    if (!isObject(raw) || typeof raw.name !== 'string' || !isFieldKind(raw.kind)) {
        return undefined;
    }

    if (raw.kind === 'list' && !allowList) {
        return undefined;
    }

    const kind = raw.kind;
    return {
        name: raw.name,
        kind,
        label: asString(raw.label, raw.name),
        help: typeof raw.help === 'string' ? raw.help : undefined,
        required: raw.required === true,
        translatable: typeof raw.translatable === 'boolean' ? raw.translatable : defaultTranslatable(kind),
        maxLength: isTextKind(kind) ? textLimit(kind, asNumber(raw.maxLength)) : asNumber(raw.maxLength),
        options: parseOptions(raw.options),
        default: raw.default,
        minItems: asNumber(raw.minItems),
        maxItems: asNumber(raw.maxItems),
        itemLabel: typeof raw.itemLabel === 'string' ? raw.itemLabel : undefined,
        min: asNumber(raw.min),
        max: asNumber(raw.max),
        step: asNumber(raw.step),
        group: typeof raw.group === 'string' && raw.group ? raw.group : undefined,
        seoRole: asSeoRole(raw.seoRole),
        fields: kind === 'list' ? parseFields(raw.fields, false) : [],
    };
};

/** Fields of an unknown kind are skipped: their values stay in the document untouched. */
export const parseFields = (raw: unknown, allowList = true): FieldDefinition[] =>
    asArray(raw)
        .map((field) => parseField(field, allowList))
        .filter((field): field is FieldDefinition => field !== undefined);

const asCategory = (value: unknown): SectionCategory =>
    SECTION_CATEGORIES.includes(value as SectionCategory) ? (value as SectionCategory) : 'content';

const parseSectionType = (raw: unknown): SectionTypeDefinition | undefined => {
    if (!isObject(raw) || typeof raw.type !== 'string') {
        return undefined;
    }

    return {
        type: raw.type,
        label: asString(raw.label, raw.type),
        description: asString(raw.description),
        category: asCategory(raw.category),
        icon: asString(raw.icon, 'square'),
        excludeFromSeoAnalysis: raw.excludeFromSeoAnalysis === true,
        fields: parseFields(raw.fields),
    };
};

/**
 * Reads `GET /api/content-model` (section-types.json). Tolerant where it can be: unknown field kinds
 * and malformed entries are skipped, missing flags take their documented defaults. Only a top level
 * that is not the format at all is an error.
 */
export const parseContentModel = (raw: unknown): ContentModel => {
    if (!isObject(raw) || !Array.isArray(raw.sectionTypes)) {
        throw new ContentModelError('The content model has no sectionTypes.');
    }

    return {
        version: asNumber(raw.version) ?? 1,
        sectionTypes: raw.sectionTypes
            .map(parseSectionType)
            .filter((type): type is SectionTypeDefinition => type !== undefined),
        globals: { fields: parseFields(isObject(raw.globals) ? raw.globals.fields : []) },
    };
};
