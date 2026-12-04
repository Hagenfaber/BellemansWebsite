import type { JSX } from 'react';
import type { ResolvedPage } from '@/lib/api/types';
import { toImage } from '@/lib/content/resolved-values';
import type { SiteGlobals } from '@/lib/site/globals';
import type { SiteData } from '@/lib/site/page-data';
import { toAbsoluteUrl } from '@/lib/site/paths';
import { buildFaqStructuredData, type FaqEntry } from './faq-structured-data';
import { OG_TYPE } from './site-constants';
import { buildStructuredData } from './structured-data';

export type HeadTags = {
    meta: JSX.IntrinsicElements['meta'][];
    links: JSX.IntrinsicElements['link'][];
    scripts: JSX.IntrinsicElements['script'][];
};

export const X_DEFAULT_HREFLANG = 'x-default';

const NO_INDEX = { name: 'robots', content: 'noindex' };

const jsonLd = (data: unknown): JSX.IntrinsicElements['script'] => ({
    type: 'application/ld+json',
    children: JSON.stringify(data),
});

/** The site's favicon from the theme; no icon link when the site has none. */
export const buildFaviconLinks = (globals: Pick<SiteGlobals, 'favicon'>): HeadTags['links'] => {
    if (!globals.favicon) {
        return [];
    }

    return [{ rel: 'icon', href: globals.favicon.url }];
};

/** Tags every page of a language shares: Open Graph site tags, the favicon and the organisation JSON-LD. */
const buildSiteHead = (globals: SiteGlobals, siteUrl: string): HeadTags => {
    const structuredData = buildStructuredData(globals, siteUrl);
    return {
        meta: [
            { property: 'og:type', content: OG_TYPE },
            { property: 'og:site_name', content: globals.siteName },
            { property: 'og:locale', content: globals.ogLocale },
        ],
        links: buildFaviconLinks(globals),
        scripts: structuredData ? [jsonLd(structuredData)] : [],
    };
};

/** The page's own share image, else the site's default, else the logo; nothing when the site has none. */
const buildOgImage = (page: ResolvedPage, globals: SiteGlobals): HeadTags['meta'] => {
    const image = toImage(page.seo.ogImage) ?? globals.ogImage ?? globals.logo;
    if (!image) {
        return [];
    }

    return [
        { property: 'og:image', content: image.url },
        { property: 'og:image:alt', content: image.alt },
    ];
};

/** hreflang per language the page is published in, plus x-default → the default language's version. */
const buildAlternateLinks = (siteUrl: string, page: ResolvedPage, defaultLanguage: string) => {
    const links = page.alternates.map((alternate) => ({
        rel: 'alternate',
        hrefLang: alternate.language,
        href: toAbsoluteUrl(siteUrl, alternate.href),
    }));
    const fallback = page.alternates.find((alternate) => alternate.language === defaultLanguage);
    if (!fallback) {
        return links;
    }

    return [...links, { rel: 'alternate', hrefLang: X_DEFAULT_HREFLANG, href: toAbsoluteUrl(siteUrl, fallback.href) }];
};

type PageHeadOptions = SiteData & {
    page: ResolvedPage;
    faqEntries?: readonly FaqEntry[];
};

/** Title, description, canonical, alternates, Open Graph, FAQ JSON-LD and noindex of one page. */
export const buildPageHead = (
    { site, siteUrl, page, faqEntries = [] }: PageHeadOptions,
    globals: SiteGlobals,
): HeadTags => {
    const canonical = toAbsoluteUrl(siteUrl, page.path);
    const faq = buildFaqStructuredData(faqEntries);
    const siteHead = buildSiteHead(globals, siteUrl);

    return {
        meta: [
            { title: page.seo.title },
            { name: 'description', content: page.seo.description },
            ...(page.seo.noIndex ? [NO_INDEX] : []),
            ...siteHead.meta,
            { property: 'og:title', content: page.seo.title },
            { property: 'og:description', content: page.seo.description },
            { property: 'og:url', content: canonical },
            ...buildOgImage(page, globals),
        ],
        links: [
            ...siteHead.links,
            { rel: 'canonical', href: canonical },
            ...buildAlternateLinks(siteUrl, page, site.defaultLanguage),
        ],
        scripts: [...siteHead.scripts, ...(faq ? [jsonLd(faq)] : [])],
    };
};

/** The 404 page: its title, never indexed. */
export const buildNotFoundHead = (globals: SiteGlobals): HeadTags => ({
    meta: [{ title: globals.notFoundTitle }, NO_INDEX],
    links: buildFaviconLinks(globals),
    scripts: [],
});

/** Previews are drafts: never indexed, whatever the page says. */
export const withNoIndex = (head: HeadTags): HeadTags => ({
    ...head,
    meta: [...head.meta.filter((meta) => meta.name !== 'robots'), NO_INDEX],
});
