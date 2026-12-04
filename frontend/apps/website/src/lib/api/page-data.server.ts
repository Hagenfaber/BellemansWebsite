import { getAdminOrigin } from '@/lib/preview/admin-origin.server';
import { getSiteUrl } from '@/lib/seo/site-url.server';
import type { PageData, PreviewLoadResult, SiteData } from '@/lib/site/page-data';
import { languageForPath } from '@/lib/site/paths';
import { type ApiResult, type ContentSource, getLanguages, getSite, resolveRoute } from './public-api.server';
import { isRedirectResolution, redirectStatus } from './route-resolution';
import type { RouteResolution } from './types';

export type PageOutcome =
    | { kind: 'page'; data: PageData }
    | { kind: 'not-found'; data: SiteData }
    | { kind: 'redirect'; location: string; statusCode: 301 | 302 }
    | { kind: 'unauthorized' }
    | { kind: 'unavailable' };

const UNAVAILABLE = { kind: 'unavailable' } as const;
const UNAUTHORIZED = { kind: 'unauthorized' } as const;

const loadSite = async (language: string, source: ContentSource): Promise<ApiResult<SiteData>> => {
    const result = await getSite(language, source);
    if (result.status !== 'ok') {
        return result;
    }

    return { status: 'ok', data: { site: result.data, siteUrl: getSiteUrl() } };
};

/** Maps a failed site load: an expired preview token stays visible as such, anything else is a 503. */
const siteFailure = (status: 'not-found' | 'unauthorized' | 'unavailable') => {
    if (status === 'unauthorized') {
        return UNAUTHORIZED;
    }

    return UNAVAILABLE;
};

const loadNotFound = async (path: string, source: ContentSource): Promise<PageOutcome> => {
    const languages = await getLanguages();
    if (languages.status !== 'ok') {
        return UNAVAILABLE;
    }

    const language = languageForPath(path, languages.data);
    if (!language) {
        return UNAVAILABLE;
    }

    const site = await loadSite(language, source);
    if (site.status !== 'ok') {
        return siteFailure(site.status);
    }

    return { kind: 'not-found', data: site.data };
};

const loadResolution = async (resolution: RouteResolution, source: ContentSource): Promise<PageOutcome> => {
    if (isRedirectResolution(resolution)) {
        return { kind: 'redirect', location: resolution.location, statusCode: redirectStatus(resolution.statusCode) };
    }

    const site = await loadSite(resolution.language, source);
    if (site.status !== 'ok') {
        return siteFailure(site.status);
    }

    return { kind: 'page', data: { ...site.data, page: resolution.page } };
};

/** Resolves a path to a page (or redirect, or 404 with chrome) and loads the site chrome of its language. */
export const loadPageData = async (path: string, source: ContentSource = {}): Promise<PageOutcome> => {
    const resolution = await resolveRoute(path, source);
    switch (resolution.status) {
        case 'ok':
            return loadResolution(resolution.data, source);
        case 'not-found':
            return loadNotFound(path, source);
        case 'unauthorized':
            return UNAUTHORIZED;
        case 'unavailable':
            return UNAVAILABLE;
        default:
            return resolution satisfies never;
    }
};

type PreviewRequest = { token: string; path: string };

/** The draft version of a path. A language-prefix redirect is followed once; redirects never apply in preview. */
export const loadPreviewData = async ({ token, path }: PreviewRequest): Promise<PreviewLoadResult> => {
    const context = { adminOrigin: getAdminOrigin(), token, path };
    if (!token) {
        return { ...context, kind: 'unauthorized' };
    }

    const source = { previewToken: token };
    const first = await loadPageData(path, source);
    const outcome = first.kind === 'redirect' ? await loadPageData(first.location, source) : first;
    if (outcome.kind === 'redirect') {
        return { ...context, kind: 'unavailable' };
    }

    return { ...context, ...outcome };
};
