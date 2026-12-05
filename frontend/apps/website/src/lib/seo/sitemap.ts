import type { SitemapPage } from '@/lib/api/types';
import { toAbsoluteUrl } from '@/lib/site/paths';
import { X_DEFAULT_HREFLANG } from './head';
import { escapeXml } from './xml';

const CHANGE_FREQUENCY = 'monthly';
const HOME_PRIORITY = '1.0';
const PAGE_PRIORITY = '0.8';

type SitemapOptions = {
    siteUrl: string;
    defaultLanguage: string;
    pages: readonly SitemapPage[];
};

const alternateLink = (hrefLang: string, href: string) =>
    `    <xhtml:link rel="alternate" hreflang="${escapeXml(hrefLang)}" href="${escapeXml(href)}"/>`;

/** Every language version of the page, plus x-default → the default language's version. */
const buildAlternates = (siteUrl: string, page: SitemapPage, defaultLanguage: string): string[] => {
    const links = page.urls.map((url) => alternateLink(url.language, toAbsoluteUrl(siteUrl, url.path)));
    const fallback = page.urls.find((url) => url.language === defaultLanguage);
    if (!fallback) {
        return links;
    }

    return [...links, alternateLink(X_DEFAULT_HREFLANG, toAbsoluteUrl(siteUrl, fallback.path))];
};

/**
 * A W3C date-time to the second in UTC (`2026-12-05T10:42:39Z`), the form the sitemap protocol documents.
 * Undefined for a value that is not a date, so a bad value drops the `<lastmod>` rather than the sitemap.
 */
export const toW3cDateTime = (value: string): string | undefined => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return undefined;
    }

    return date.toISOString().replace(/\.\d{3}Z$/, 'Z');
};

const lastModifiedTag = (page: SitemapPage): string[] => {
    const lastModified = toW3cDateTime(page.lastModified);
    return lastModified ? [`    <lastmod>${lastModified}</lastmod>`] : [];
};

const buildUrlEntry = (loc: string, page: SitemapPage, alternates: readonly string[]): string =>
    [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        ...lastModifiedTag(page),
        ...alternates,
        `    <changefreq>${CHANGE_FREQUENCY}</changefreq>`,
        `    <priority>${page.isHome ? HOME_PRIORITY : PAGE_PRIORITY}</priority>`,
        '  </url>',
    ].join('\n');

/**
 * Every indexable page in every language it is published in, each listing all of its language alternates and
 * when it was last published (Google's signal to recrawl; it ignores changefreq and priority).
 */
export const buildSitemapXml = ({ siteUrl, defaultLanguage, pages }: SitemapOptions): string => {
    const entries = pages
        .filter((page) => !page.noIndex)
        .flatMap((page) => {
            const alternates = buildAlternates(siteUrl, page, defaultLanguage);
            return page.urls.map((url) => buildUrlEntry(toAbsoluteUrl(siteUrl, url.path), page, alternates));
        });

    return [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
        ...entries,
        '</urlset>',
        '',
    ].join('\n');
};
