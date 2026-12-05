import type { paths } from '@generated/schema';
import createClient from 'openapi-fetch';
import { resolvePublicApiUrl } from './public-api-url';
import type { FeedResponse, LanguageResponse, RouteResolution, SitemapResponse, SiteResponse } from './types';

/** A request the API does not answer within this time counts as the API being unavailable. */
const REQUEST_TIMEOUT_MS = 5000;
const HTTP_UNAUTHORIZED = 401;
const HTTP_NOT_FOUND = 404;

export type ApiResult<T> =
    | { status: 'ok'; data: T }
    | { status: 'not-found' }
    | { status: 'unauthorized' }
    | { status: 'unavailable' };

const NOT_FOUND = { status: 'not-found' } as const;
const UNAUTHORIZED = { status: 'unauthorized' } as const;
const UNAVAILABLE = { status: 'unavailable' } as const;

const client = createClient<paths>({ baseUrl: resolvePublicApiUrl() });

const timeoutSignal = () => AbortSignal.timeout(REQUEST_TIMEOUT_MS);

const logUnavailable = (operation: string, reason: unknown) => {
    console.error(`[public-api] ${operation} failed: ${reason instanceof Error ? reason.message : String(reason)}`);
};

const failure = (operation: string, status: number) => {
    if (status === HTTP_NOT_FOUND) {
        return NOT_FOUND;
    }

    if (status === HTTP_UNAUTHORIZED) {
        return UNAUTHORIZED;
    }

    logUnavailable(operation, `HTTP ${status}`);
    return UNAVAILABLE;
};

/** `T` is the website's view of the response: the API's JSON with free-form values typed as JSON. */
const request = async <T>(
    operation: string,
    call: () => Promise<{ data?: unknown; response: Response }>,
): Promise<ApiResult<T>> => {
    try {
        const { data, response } = await call();
        if (data === undefined) {
            return failure(operation, response.status);
        }

        return { status: 'ok', data: data as T };
    } catch (error) {
        logUnavailable(operation, error);
        return UNAVAILABLE;
    }
};

/** Reads either the published site or, with a preview token, the drafts. */
export type ContentSource = { previewToken?: string };

export const getLanguages = () =>
    request<LanguageResponse[]>('GET /api/languages', () => client.GET('/api/languages', { signal: timeoutSignal() }));

export const getSitemap = () =>
    request<SitemapResponse>('GET /api/sitemap', () => client.GET('/api/sitemap', { signal: timeoutSignal() }));

export const getSite = (languageCode: string, { previewToken }: ContentSource = {}) => {
    if (previewToken === undefined) {
        return request<SiteResponse>(`GET /api/site/${languageCode}`, () =>
            client.GET('/api/site/{languageCode}', { params: { path: { languageCode } }, signal: timeoutSignal() }),
        );
    }

    return request<SiteResponse>(`GET /api/preview/site/${languageCode}`, () =>
        client.GET('/api/preview/site/{languageCode}', {
            params: { path: { languageCode }, header: { 'X-Preview-Token': previewToken } },
            signal: timeoutSignal(),
        }),
    );
};

/** The live posts of one language for its RSS feed. */
export const getFeed = (languageCode: string) =>
    request<FeedResponse>(`GET /api/site/${languageCode}/feed`, () =>
        client.GET('/api/site/{languageCode}/feed', { params: { path: { languageCode } }, signal: timeoutSignal() }),
    );

export const resolveRoute = (path: string, { previewToken }: ContentSource = {}) => {
    if (previewToken === undefined) {
        return request<RouteResolution>('GET /api/routes/resolve', () =>
            client.GET('/api/routes/resolve', { params: { query: { path } }, signal: timeoutSignal() }),
        );
    }

    return request<RouteResolution>('GET /api/preview/routes/resolve', () =>
        client.GET('/api/preview/routes/resolve', {
            params: { query: { path }, header: { 'X-Preview-Token': previewToken } },
            signal: timeoutSignal(),
        }),
    );
};
