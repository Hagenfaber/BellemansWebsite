import type { PaperDto } from 'yoastseo/contract';
import type { ContentModel, FieldDefinition } from '@/features/content-model/types';
import { findSectionType } from '@/features/content-model/utils';
import type { PageDocument, Section, Values } from '@/features/editor/types';
import { asImageValue, asLinkValue, effectiveFieldValue, listItems } from '@/features/editor/utils';
import { absoluteUrl, pagePath } from './page-paths';
import { escapeHtml, isSafeHref, markdownToHtml, paragraphHtml } from './seo-html';

/** A page's path on the website in a language, for links to other pages; undefined when unknown. */
export type PagePathLookup = (pageId: string, language: string) => string | undefined;

type PaperContext = {
    model: ContentModel;
    language: string;
    defaultLanguage: string;
    pagePathOf: PagePathLookup;
};

const asText = (value: unknown): string => (typeof value === 'string' ? value : '');

const headingHtml = (level: 'h1' | 'h2' | 'h3', text: string): string => {
    const flat = text.replace(/\s+/g, ' ').trim();
    return flat ? `<${level}>${escapeHtml(flat)}</${level}>` : '';
};

const linkHtml = (value: unknown, context: PaperContext): string => {
    const link = asLinkValue(value);
    if (!link) {
        return '';
    }

    const href =
        link.target.kind === 'page' ? context.pagePathOf(link.target.pageId, context.language) : link.target.url.trim();
    const label = escapeHtml(link.label.trim());
    if (!href || !isSafeHref(href)) {
        return label ? `<p>${label}</p>` : '';
    }

    return `<p><a href="${escapeHtml(href)}">${label || escapeHtml(href)}</a></p>`;
};

const imageHtml = (value: unknown): string => {
    const image = asImageValue(value);
    return image ? `<img src="/media/${encodeURIComponent(image.mediaId)}" alt="${escapeHtml(image.alt.trim())}">` : '';
};

const textHtml = (field: FieldDefinition, text: string): string => {
    if ((field.kind === 'text' || field.kind === 'longText') && field.seoRole && field.seoRole !== 'ignore') {
        return headingHtml(field.seoRole, text);
    }

    return field.kind === 'markdown' ? markdownToHtml(text) : paragraphHtml(text);
};

const fieldHtml = (field: FieldDefinition, values: Values, context: PaperContext): string => {
    if (field.seoRole === 'ignore') {
        return '';
    }

    if (field.kind === 'list') {
        return listItems(values, field.name)
            .map((item) => fieldsHtml(field.fields, item.values, context))
            .join('');
    }

    const value = effectiveFieldValue(values, field, context.language, context.defaultLanguage);
    switch (field.kind) {
        case 'text':
        case 'longText':
        case 'markdown':
            return textHtml(field, asText(value));
        case 'link':
            return linkHtml(value, context);
        case 'image':
            return imageHtml(value);
        default:
            return '';
    }
};

const fieldsHtml = (fields: readonly FieldDefinition[], values: Values, context: PaperContext): string =>
    fields.map((field) => fieldHtml(field, values, context)).join('');

/**
 * The page's visible content in one language as HTML, the way the analysis reads it: sections in order,
 * hidden ones and types excluded from the analysis left out; fields by their SEO role (heading, body
 * text, or ignored), links, images with their alt text, and list items in place.
 */
export const seoPaperText = (sections: readonly Section[], context: PaperContext): string =>
    sections
        .filter((section) => !section.hidden)
        .map((section) => {
            const type = findSectionType(context.model, section.type);
            return type && !type.excludeFromSeoAnalysis ? fieldsHtml(type.fields, section.values, context) : '';
        })
        .join('\n');

/** `nl` → `nl_NL`; a language without a usual region keeps its code alone. */
const DEFAULT_LOCALES: Record<string, string> = {
    nl: 'nl_NL',
    en: 'en_GB',
    fr: 'fr_FR',
    de: 'de_DE',
    es: 'es_ES',
    it: 'it_IT',
    pt: 'pt_PT',
};

/** The locale for the analysis: the site's own Open Graph locale when set, else a usual one for the language. */
export const analysisLocale = (language: string, ogLocale?: string): string => {
    const own = ogLocale?.trim();
    if (own && /^[a-z]{2,3}([_-][A-Za-z]{2})?$/.test(own)) {
        return own.replace('-', '_');
    }

    return DEFAULT_LOCALES[language] ?? language;
};

export type SeoPaperInput = PaperContext & {
    document: PageDocument;
    isHome: boolean;
    websiteUrl: string;
    locale: string;
    /** The page's own path for its slug; a post's goes through its blog page. Default: an ordinary page's. */
    ownPath?: (slug: string, language: string) => string;
    /** The SEO title's width in pixels as Google renders it; left out when it cannot be measured. */
    titleWidth?: number;
};

/** The SEO title the website uses: the page's own, else its menu name. */
export const seoTitle = (document: PageDocument, language: string): string => {
    const localized = document.localized[language];
    return (localized?.metaTitle || localized?.navigationLabel || '').trim();
};

/** Everything the analysis needs about one language of the page, in Yoast's serializable form. */
export const buildSeoPaper = (input: SeoPaperInput): PaperDto => {
    const { document, language, defaultLanguage } = input;
    const localized = document.localized[language];
    const slug = localized?.slug ?? '';
    const paper: PaperDto = {
        text: seoPaperText(document.sections, input),
        keyphrase: localized?.focusKeyphrase.trim() ?? '',
        title: seoTitle(document, language),
        description: localized?.metaDescription.trim() ?? '',
        slug,
        permalink: absoluteUrl(
            input.websiteUrl,
            input.ownPath ? input.ownPath(slug, language) : pagePath(slug, language, defaultLanguage),
        ),
        locale: input.locale,
        isFrontPage: input.isHome,
    };

    return input.titleWidth === undefined ? paper : { ...paper, titleWidth: input.titleWidth };
};
