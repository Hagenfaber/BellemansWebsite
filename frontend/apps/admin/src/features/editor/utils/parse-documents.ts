import type { GlobalsDocument, ListItem, PageDocument, PageLocalized, PostMeta, Section, Values } from '../types';

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

const asString = (value: unknown): string => (typeof value === 'string' ? value : '');

const asValues = (value: unknown): Values => (isObject(value) ? value : {});

const toImage = (value: unknown): PageLocalized['ogImage'] => {
    if (!isObject(value) || typeof value.mediaId !== 'string') {
        return null;
    }

    return { mediaId: value.mediaId, alt: asString(value.alt) };
};

/** Unknown keys are kept, so saving never drops data the admin does not know about. */
const toLocalized = (value: unknown): PageLocalized => {
    const raw = asValues(value);
    return {
        ...raw,
        slug: asString(raw.slug),
        navigationLabel: asString(raw.navigationLabel),
        metaTitle: asString(raw.metaTitle),
        metaDescription: asString(raw.metaDescription),
        focusKeyphrase: asString(raw.focusKeyphrase),
        ogImage: toImage(raw.ogImage),
        noIndex: raw.noIndex === true,
        published: raw.published === true,
    };
};

const toPost = (value: unknown): PostMeta | null =>
    isObject(value) ? { ...value, date: asString(value.date), coverImage: toImage(value.coverImage) } : null;

const toSection = (value: unknown): Section | undefined => {
    if (!isObject(value) || typeof value.id !== 'string' || typeof value.type !== 'string') {
        return undefined;
    }

    return { ...value, id: value.id, type: value.type, hidden: value.hidden === true, values: asValues(value.values) };
};

/** Reads a page document from the API: missing parts get their empty form, malformed sections are dropped. */
export const toPageDocument = (raw: unknown): PageDocument => {
    const document = asValues(raw);
    const localized = asValues(document.localized);
    return {
        ...document,
        showInNavigation: document.showInNavigation === true,
        localized: Object.fromEntries(Object.entries(localized).map(([code, value]) => [code, toLocalized(value)])),
        sections: (Array.isArray(document.sections) ? document.sections : [])
            .map(toSection)
            .filter((section): section is Section => section !== undefined),
        ...(isObject(document.post) ? { post: toPost(document.post) } : {}),
    };
};

export const toGlobalsDocument = (raw: unknown): GlobalsDocument => {
    const document = asValues(raw);
    return { ...document, values: asValues(document.values) };
};

/** A list value: well-formed items only. */
export const toListItems = (value: unknown): ListItem[] =>
    (Array.isArray(value) ? value : []).filter(
        (item): item is ListItem => isObject(item) && typeof item.id === 'string' && isObject(item.values),
    );

export const emptyLocalized = (slug: string, navigationLabel: string): PageLocalized => ({
    slug,
    navigationLabel,
    metaTitle: '',
    metaDescription: '',
    focusKeyphrase: '',
    ogImage: null,
    noIndex: false,
    published: false,
});
