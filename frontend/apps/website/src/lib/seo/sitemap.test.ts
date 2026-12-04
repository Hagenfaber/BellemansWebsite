import { describe, expect, it } from 'vitest';
import type { SitemapPage } from '@/lib/api/types';
import { SITE_URL } from '@/lib/site/test-fixtures';
import { buildSitemapXml } from './sitemap';

const PAGES: SitemapPage[] = [
    {
        pageId: 'home',
        isHome: true,
        noIndex: false,
        urls: [
            { language: 'nl', path: '/' },
            { language: 'en', path: '/en' },
        ],
    },
    {
        pageId: 'over',
        isHome: false,
        noIndex: false,
        urls: [
            { language: 'nl', path: '/over' },
            { language: 'en', path: '/en/about' },
        ],
    },
    { pageId: 'demo', isHome: false, noIndex: true, urls: [{ language: 'nl', path: '/demo' }] },
    { pageId: 'en-only', isHome: false, noIndex: false, urls: [{ language: 'en', path: '/en/news' }] },
];

const sitemap = buildSitemapXml({ siteUrl: SITE_URL, defaultLanguage: 'nl', pages: PAGES });
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const entryFor = (loc: string) => sitemap.split('<url>').find((block) => block.includes(`<loc>${loc}</loc>`)) ?? '';

describe('buildSitemapXml', () => {
    it('declares the sitemap and xhtml namespaces', () => {
        expect(sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
        expect(sitemap).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
    });

    it('lists every language version of every indexable page and leaves noindex pages out', () => {
        expect(locs).toEqual([
            'https://www.example.be/',
            'https://www.example.be/en',
            'https://www.example.be/over',
            'https://www.example.be/en/about',
            'https://www.example.be/en/news',
        ]);
    });

    it('gives each URL all language alternates plus x-default', () => {
        const entry = entryFor('https://www.example.be/en/about');
        expect(entry).toContain('<xhtml:link rel="alternate" hreflang="nl" href="https://www.example.be/over"/>');
        expect(entry).toContain('<xhtml:link rel="alternate" hreflang="en" href="https://www.example.be/en/about"/>');
        expect(entry).toContain(
            '<xhtml:link rel="alternate" hreflang="x-default" href="https://www.example.be/over"/>',
        );
    });

    it('omits x-default for a page without a default-language version', () => {
        expect(entryFor('https://www.example.be/en/news')).not.toContain('x-default');
    });

    it('prioritises the home page', () => {
        expect(entryFor('https://www.example.be/')).toContain('<priority>1.0</priority>');
        expect(entryFor('https://www.example.be/over')).toContain('<priority>0.8</priority>');
    });

    it('escapes XML special characters', () => {
        const xml = buildSitemapXml({
            siteUrl: 'https://example.be/a&b',
            defaultLanguage: 'nl',
            pages: PAGES.slice(0, 1),
        });
        expect(xml).toContain('<loc>https://example.be/a&amp;b/</loc>');
    });
});
