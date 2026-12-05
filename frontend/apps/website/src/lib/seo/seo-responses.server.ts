import { getFeed, getLanguages, getSite, getSitemap, resolveRoute } from '@/lib/api/public-api.server';
import type { SitemapPage, SitemapResponse, SiteResponse } from '@/lib/api/types';
import { readGlobals } from '@/lib/site/globals';
import { readIndexNowKey } from './indexnow';
import { buildLlmsTxt, type LlmsPage } from './llms';
import { buildRobotsTxt } from './robots';
import { buildRssXml, feedLanguage } from './rss';
import { getSiteUrl } from './site-url.server';
import { buildSitemapXml } from './sitemap';

const XML = 'application/xml; charset=utf-8';
const PLAIN_TEXT = 'text/plain; charset=utf-8';
const RSS = 'application/rss+xml; charset=utf-8';
const NOT_FOUND = 404;
const SERVICE_UNAVAILABLE = 503;
/** Crawlers fetch these often; the content changes rarely. */
const CACHE_CONTROL = 'public, max-age=300';

const textResponse = (body: string, contentType: string) =>
    new Response(body, { headers: { 'Content-Type': contentType, 'Cache-Control': CACHE_CONTROL } });

// Hardcoded on purpose: the CMS that holds every text is what cannot be reached.
const unavailableResponse = () =>
    new Response('Service Unavailable', { status: SERVICE_UNAVAILABLE, headers: { 'Content-Type': PLAIN_TEXT } });

const notFoundResponse = () =>
    new Response('Not Found', { status: NOT_FOUND, headers: { 'Content-Type': PLAIN_TEXT } });

type SeoSources = { sitemap: SitemapResponse; site: SiteResponse };

const loadDefaultSite = async (): Promise<SiteResponse | undefined> => {
    const languages = await getLanguages();
    const defaultLanguage = languages.status === 'ok' && languages.data.find((language) => language.isDefault);
    if (!defaultLanguage) {
        return undefined;
    }

    const site = await getSite(defaultLanguage.code);
    return site.status === 'ok' ? site.data : undefined;
};

/** The sitemap and the default language's site, or undefined when the Public API cannot provide them. */
const loadSeoSources = async (): Promise<SeoSources | undefined> => {
    const [sitemap, site] = await Promise.all([getSitemap(), loadDefaultSite()]);
    if (sitemap.status !== 'ok' || !site) {
        return undefined;
    }

    return { sitemap: sitemap.data, site };
};

export const sitemapResponse = async () => {
    const sources = await loadSeoSources();
    if (!sources) {
        return unavailableResponse();
    }

    return textResponse(
        buildSitemapXml({
            siteUrl: getSiteUrl(),
            defaultLanguage: sources.site.defaultLanguage,
            pages: sources.sitemap.pages,
        }),
        XML,
    );
};

const toLlmsPage = async (page: SitemapPage, defaultLanguage: string): Promise<LlmsPage | undefined> => {
    const url = page.urls.find((candidate) => candidate.language === defaultLanguage);
    if (!url) {
        return undefined;
    }

    const resolution = await resolveRoute(url.path);
    if (resolution.status !== 'ok' || resolution.data.kind !== 'page') {
        return undefined;
    }

    const { seo } = resolution.data.page;
    return { path: url.path, title: seo.title, description: seo.description };
};

export const llmsResponse = async () => {
    const sources = await loadSeoSources();
    if (!sources) {
        return unavailableResponse();
    }

    const { site, sitemap } = sources;
    const indexable = sitemap.pages.filter((page) => !page.noIndex);
    const pages = await Promise.all(indexable.map((page) => toLlmsPage(page, site.defaultLanguage)));

    return textResponse(
        buildLlmsTxt({
            siteUrl: getSiteUrl(),
            defaultLanguage: site.defaultLanguage,
            languages: site.languages,
            globals: readGlobals(site.globals),
            pages: pages.filter((page): page is LlmsPage => page !== undefined),
        }),
        PLAIN_TEXT,
    );
};

/** The RSS 2.0 feed of a language's live posts: `/rss.xml` (default language) or `/{lang}/rss.xml`. */
export const feedResponse = async (prefix?: string) => {
    const languages = await getLanguages();
    if (languages.status !== 'ok') {
        return unavailableResponse();
    }

    const language = feedLanguage(languages.data, prefix);
    const defaultLanguage = languages.data.find((candidate) => candidate.isDefault);
    if (!language || !defaultLanguage) {
        return notFoundResponse();
    }

    const feed = await getFeed(language.code);
    if (feed.status === 'not-found') {
        return notFoundResponse();
    }

    if (feed.status !== 'ok') {
        return unavailableResponse();
    }

    return textResponse(
        buildRssXml({
            siteUrl: getSiteUrl(),
            language: language.code,
            defaultLanguage: defaultLanguage.code,
            feed: feed.data,
        }),
        RSS,
    );
};

export const robotsResponse = () => textResponse(buildRobotsTxt(getSiteUrl()), PLAIN_TEXT);

/** The IndexNow key file: the bare key as plain text, or a 404 when the site has no key. */
export const indexNowKeyResponse = (env: NodeJS.ProcessEnv = process.env) => {
    const key = readIndexNowKey(env);
    return key ? textResponse(key, PLAIN_TEXT) : notFoundResponse();
};
