import type { SitemapPage } from '@/lib/api/types';
import { toAbsoluteUrl } from '@/lib/site/paths';
import { X_DEFAULT_HREFLANG } from './head';

const CHANGE_FREQUENCY = 'monthly';
const HOME_PRIORITY = '1.0';
const PAGE_PRIORITY = '0.8';

type SitemapOptions = {
    siteUrl: string;
    defaultLanguage: string;
    pages: readonly SitemapPage[];
};

const escapeXml = (value: string) =>
    value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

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

const buildUrlEntry = (loc: string, alternates: readonly string[], isHome: boolean): string =>
    [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        ...alternates,
        `    <changefreq>${CHANGE_FREQUENCY}</changefreq>`,
        `    <priority>${isHome ? HOME_PRIORITY : PAGE_PRIORITY}</priority>`,
        '  </url>',
    ].join('\n');

/** Every indexable page in every language it is published in, each listing all of its language alternates. */
export const buildSitemapXml = ({ siteUrl, defaultLanguage, pages }: SitemapOptions): string => {
    const entries = pages
        .filter((page) => !page.noIndex)
        .flatMap((page) => {
            const alternates = buildAlternates(siteUrl, page, defaultLanguage);
            return page.urls.map((url) => buildUrlEntry(toAbsoluteUrl(siteUrl, url.path), alternates, page.isHome));
        });

    return [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
        ...entries,
        '</urlset>',
        '',
    ].join('\n');
};
