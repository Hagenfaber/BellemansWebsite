import { notFound, redirect } from '@tanstack/react-router';
import { createIsomorphicFn, createServerFn } from '@tanstack/react-start';
import { setResponseHeader, setResponseStatus } from '@tanstack/react-start/server';
import type { PageData, PreviewLoadResult } from '@/lib/site/page-data';
import { isSitePath, withSearch } from '@/lib/site/paths';
import { loadPageData, loadPreviewData } from './page-data.server';

const SERVICE_UNAVAILABLE = 503;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

const parsePathInput = (input: unknown): { path: string } => {
    if (!isRecord(input) || !isSitePath(input.path)) {
        throw new Error('Expected a site path such as /over');
    }

    return { path: input.path };
};

const parsePreviewInput = (input: unknown): { token: string; path: string } => {
    const { path } = parsePathInput(input);
    const token = isRecord(input) && typeof input.token === 'string' ? input.token : '';
    return { token, path };
};

/**
 * Runs on the website server only: the browser never calls the Public API. During SSR it executes in
 * process; on client-side navigation the browser reaches it as a same-origin RPC.
 */
export const fetchPageData = createServerFn({ method: 'GET' })
    .validator(parsePathInput)
    .handler(({ data }) => loadPageData(data.path));

/** POST keeps the preview token out of URLs and caches; drafts are never cached. */
export const fetchPreviewData = createServerFn({ method: 'POST' })
    .validator(parsePreviewInput)
    .handler(({ data }) => {
        setResponseHeader('Cache-Control', 'no-store');
        return loadPreviewData(data);
    });

/** Thrown when the Public API cannot supply the page or the site. */
export class SiteUnavailableError extends Error {
    constructor() {
        super('The content service is unavailable.');
        this.name = 'SiteUnavailableError';
    }
}

const markServiceUnavailable = createIsomorphicFn().server(() => setResponseStatus(SERVICE_UNAVAILABLE));

type PageLocation = {
    pathname: string;
    searchStr: string;
};

/**
 * Loads a public page, or throws what the router needs instead: the API's redirect (default-language prefix,
 * changed slug, redirect manager), a 404 that carries the site chrome, or a 503.
 */
export const loadPage = async ({ pathname, searchStr }: PageLocation): Promise<PageData> => {
    const result = await fetchPageData({ data: { path: pathname } });
    switch (result.kind) {
        case 'page':
            return result.data;
        case 'not-found':
            throw notFound({ data: result.data });
        case 'redirect':
            throw redirect({ href: withSearch(result.location, searchStr), statusCode: result.statusCode });
        case 'unauthorized':
        case 'unavailable':
            markServiceUnavailable();
            throw new SiteUnavailableError();
        default:
            return result satisfies never;
    }
};

export const loadPreview = (request: { token: string; path: string }): Promise<PreviewLoadResult> =>
    fetchPreviewData({ data: request });
