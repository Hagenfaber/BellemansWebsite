import type { ResolvedPage, SiteResponse } from '@/lib/api/types';

/** Chrome of one language: globals, navigation and languages, plus the public origin for absolute URLs. */
export type SiteData = {
    site: SiteResponse;
    siteUrl: string;
};

/** Everything a page view needs: the site chrome and the resolved page. */
export type PageData = SiteData & {
    page: ResolvedPage;
};

/** The outcome of loading a public URL. `not-found` carries the site so the 404 page has its chrome. */
export type PageLoadResult =
    | { kind: 'page'; data: PageData }
    | { kind: 'not-found'; data: SiteData }
    | { kind: 'redirect'; location: string; statusCode: 301 | 302 }
    | { kind: 'unavailable' };

/** The outcome of loading a draft for the preview; the admin origin drives CSP and postMessage checks. */
export type PreviewLoadResult = { adminOrigin: string; token: string; path: string } & (
    | { kind: 'page'; data: PageData }
    | { kind: 'not-found'; data: SiteData }
    | { kind: 'unauthorized' }
    | { kind: 'unavailable' }
);

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

/** Narrows the untyped `data` a not-found error carries back to site data. */
export const isSiteData = (value: unknown): value is SiteData =>
    isRecord(value) && typeof value.siteUrl === 'string' && isRecord(value.site) && isRecord(value.site.globals);

/** The site a loaded route renders: page data, a preview result or a not-found error carrying the chrome. */
export const siteDataOf = (value: unknown): SiteData | undefined => {
    if (isSiteData(value)) {
        return value;
    }

    if (isRecord(value) && isSiteData(value.data)) {
        return value.data;
    }

    return undefined;
};

/** The language a loaded route renders, from page or 404 data, if any. */
export const languageOf = (value: unknown): string | undefined => siteDataOf(value)?.site.language;
