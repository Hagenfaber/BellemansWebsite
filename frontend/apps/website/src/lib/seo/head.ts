import type { JSX } from 'react';
import type { ResolvedPage } from '@/lib/api/types';
import { type ListedPost, postMetaOf } from '@/lib/blog/posts';
import { toImage } from '@/lib/content/resolved-values';
import type { SiteGlobals } from '@/lib/site/globals';
import type { SiteData } from '@/lib/site/page-data';
import { feedPath, toAbsoluteUrl } from '@/lib/site/paths';
import type { FaqEntry } from './faq-structured-data';
import { jsonLdScript } from './json-ld';
import { OG_ARTICLE_TYPE, OG_TYPE } from './site-constants';
import { buildStructuredData } from './structured-data';

export type HeadTags = {
    meta: JSX.IntrinsicElements['meta'][];
    links: JSX.IntrinsicElements['link'][];
    scripts: JSX.IntrinsicElements['script'][];
};

export const X_DEFAULT_HREFLANG = 'x-default';

const NO_INDEX = { name: 'robots', content: 'noindex' };

/** The site's favicon from the theme; no icon link when the site has none. */
export const buildFaviconLinks = (globals: Pick<SiteGlobals, 'favicon'>): HeadTags['links'] => {
    if (!globals.favicon) {
        return [];
    }

    return [{ rel: 'icon', href: globals.favicon.url }];
};

/** Open Graph tags every page of a language shares. */
const buildSiteMeta = (globals: SiteGlobals): HeadTags['meta'] => [
    { property: 'og:site_name', content: globals.siteName },
    { property: 'og:locale', content: globals.ogLocale },
];

/** A post is an Open Graph article with its publication date; every other page a website. */
const buildTypeMeta = (page: ResolvedPage): HeadTags['meta'] => {
    const post = postMetaOf(page);
    if (!post) {
        return [{ property: 'og:type', content: OG_TYPE }];
    }

    return [
        { property: 'og:type', content: OG_ARTICLE_TYPE },
        ...(post.date ? [{ property: 'article:published_time', content: post.date }] : []),
        ...(page.dateModified ? [{ property: 'article:modified_time', content: page.dateModified }] : []),
    ];
};

/** The page's own share image, else a post's cover, else the site's default, else the logo; nothing when none. */
const buildOgImage = (page: ResolvedPage, globals: SiteGlobals): HeadTags['meta'] => {
    const image = toImage(page.seo.ogImage) ?? postMetaOf(page)?.coverImage ?? globals.ogImage ?? globals.logo;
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

/** The language's RSS feed, announced on the pages that are about posts: posts and pages listing them. */
const buildFeedLinks = (
    siteUrl: string,
    page: ResolvedPage,
    defaultLanguage: string,
    globals: SiteGlobals,
    listsPosts: boolean,
): HeadTags['links'] => {
    if (page.kind !== 'post' && !listsPosts) {
        return [];
    }

    return [
        {
            rel: 'alternate',
            type: 'application/rss+xml',
            title: globals.siteName || undefined,
            href: toAbsoluteUrl(siteUrl, feedPath(page.language, defaultLanguage)),
        },
    ];
};

type PageHeadOptions = SiteData & {
    page: ResolvedPage;
    faqEntries?: readonly FaqEntry[];
    /** The posts the page's post lists show; undefined when it has none. */
    listedPosts?: readonly ListedPost[];
};

/** Title, description, canonical, alternates, the RSS feed, Open Graph, the JSON-LD graph and noindex of one page. */
export const buildPageHead = (
    { site, siteUrl, page, faqEntries = [], listedPosts }: PageHeadOptions,
    globals: SiteGlobals,
): HeadTags => {
    const canonical = toAbsoluteUrl(siteUrl, page.path);
    const structuredData = buildStructuredData({ site, siteUrl, page, globals, faqEntries, listedPosts });

    return {
        meta: [
            { title: page.seo.title },
            { name: 'description', content: page.seo.description },
            ...(page.seo.noIndex ? [NO_INDEX] : []),
            ...buildTypeMeta(page),
            ...buildSiteMeta(globals),
            { property: 'og:title', content: page.seo.title },
            { property: 'og:description', content: page.seo.description },
            { property: 'og:url', content: canonical },
            ...buildOgImage(page, globals),
        ],
        links: [
            ...buildFaviconLinks(globals),
            { rel: 'canonical', href: canonical },
            ...buildAlternateLinks(siteUrl, page, site.defaultLanguage),
            ...buildFeedLinks(siteUrl, page, site.defaultLanguage, globals, listedPosts !== undefined),
        ],
        scripts: [jsonLdScript(structuredData)],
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
