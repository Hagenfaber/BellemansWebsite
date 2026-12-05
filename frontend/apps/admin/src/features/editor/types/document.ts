/** The values of a section, a list item or the globals: field name to value (CONTRACT-v2 "Documents"). */
export type Values = Record<string, unknown>;

/** A translatable value: language code to the kind's value. */
export type LanguageMap<T = unknown> = Record<string, T>;

export type ImageValue = { mediaId: string; alt: string };

export type VideoValue = { mediaId: string };

export type LinkTarget = { kind: 'page'; pageId: string } | { kind: 'url'; url: string };

export type LinkValue = { label: string; target: LinkTarget };

export type ListItem = { id: string; values: Values };

export type Section = { id: string; type: string; hidden: boolean; values: Values };

export type PageLocalized = {
    slug: string;
    navigationLabel: string;
    metaTitle: string;
    metaDescription: string;
    /** The search term the page should be found on; only the admin's SEO analysis uses it. */
    focusKeyphrase: string;
    ogImage: ImageValue | null;
    noIndex: boolean;
    published: boolean;
    /** Posts only: the teaser on the blog list (the meta description when empty), at most 300 characters. */
    excerpt?: string | null;
};

/** A post's own data: the date shown and sorted on (`YYYY-MM-DD`) and the image on the blog list. */
export type PostMeta = {
    date: string;
    coverImage: ImageValue | null;
};

export type PageDocument = {
    showInNavigation: boolean;
    /** A language without an entry is not published for this page. */
    localized: Record<string, PageLocalized>;
    sections: Section[];
    /** Set for a post, absent (or null) for an ordinary page. */
    post?: PostMeta | null;
};

export type GlobalsDocument = { values: Values };

/** Where a values object lives: a section (`null` for the globals root), optionally one list item in it. */
export type ValuesPath = {
    sectionId: string | null;
    item?: { listField: string; itemId: string };
};

/** A validation finding, from the Admin API or the admin's own checks. */
export type Issue = {
    severity: 'error' | 'warning';
    code: string;
    message: string;
    /** Like `sections[2].values.title.nl` or `localized.en.slug`. */
    path: string;
};

/** The two languages the editor shows: the default one, and the one translated into (if any). */
export type EditorLanguages = {
    defaultLanguage: string;
    targetLanguage?: string;
};
