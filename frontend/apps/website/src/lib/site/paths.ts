import type { LanguageResponse } from '@/lib/api/types';

const ROOT_PATH = '/';
const MAX_PATH_LENGTH = 2048;

/** The home page path of a language: `/` for the default language, `/en` for English. */
export const languageHomePath = (languageCode: string, defaultLanguageCode: string): string => {
    if (languageCode === defaultLanguageCode) {
        return ROOT_PATH;
    }

    return `/${languageCode}`;
};

export const FEED_FILE = 'rss.xml';

/** The RSS feed of a language: `/rss.xml` for the default language, `/en/rss.xml` for English. */
export const feedPath = (languageCode: string, defaultLanguageCode: string): string => {
    if (languageCode === defaultLanguageCode) {
        return `/${FEED_FILE}`;
    }

    return `/${languageCode}/${FEED_FILE}`;
};

export const toAbsoluteUrl = (siteUrl: string, path: string): string => `${siteUrl}${path}`;

/** The splat param of the catch-all route for a site path: `/en/over` → `en/over`, `/` → ``. */
export const toSplat = (path: string): string => path.replace(/^\/+/, '');

/** A site-relative path the website may forward to the API: one leading slash, no scheme or host. */
export const isSitePath = (value: unknown): value is string =>
    typeof value === 'string' &&
    value.startsWith(ROOT_PATH) &&
    !value.startsWith('//') &&
    !value.includes('\\') &&
    value.length <= MAX_PATH_LENGTH;

/** Keeps the query string of the original request on a redirect target that has none of its own. */
export const withSearch = (location: string, searchStr: string): string => {
    if (!searchStr || location.includes('?')) {
        return location;
    }

    return `${location}${searchStr}`;
};

/**
 * The language whose chrome a 404 renders in: a published non-default language prefix (`/en/…`) keeps that
 * language, anything else the default language.
 */
export const languageForPath = (path: string, languages: readonly LanguageResponse[]): string | undefined => {
    const firstSegment = path.split('/').find(Boolean);
    const prefixed = languages.find((language) => !language.isDefault && language.code === firstSegment);
    if (prefixed) {
        return prefixed.code;
    }

    return languages.find((language) => language.isDefault)?.code;
};
