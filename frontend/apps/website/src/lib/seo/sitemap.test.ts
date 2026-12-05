import { describe, expect, it } from 'vitest';
import type { SitemapPage } from '@/lib/api/types';
import { SITE_URL } from '@/lib/site/test-fixtures';
import { buildSitemapXml, toW3cDateTime } from './sitemap';

const PAGES: SitemapPage[] = [
    {
        pageId: 'home',
        isHome: true,
        lastModified: '2026-12-01T09:30:15.1234567+00:00',
        noIndex: false,
        urls: [
            { language: 'nl', path: '/' },
            { language: 'en', path: '/en' },
        ],
    },
    {
        pageId: 'over',
        isHome: false,
        lastModified: '2026-11-20T08:00:00Z',
        noIndex: false,
        urls: [
            { language: 'nl', path: '/over' },
            { language: 'en', path: '/en/about' },
        ],
    },
    {
        pageId: 'demo',
        isHome: false,
        lastModified: '2026-11-20T08:00:00Z',
        noIndex: true,
        urls: [{ language: 'nl', path: '/demo' }],
    },
    {
        pageId: 'en-only',
        isHome: false,
        lastModified: 'not a date',
        noIndex: false,
        urls: [{ language: 'en', path: '/en/news' }],
    },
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

    it('gives every language version the time the page was last published, in W3C form', () => {
        expect(entryFor('https://www.example.be/')).toContain('<lastmod>2026-12-01T09:30:15Z</lastmod>');
        expect(entryFor('https://www.example.be/en')).toContain('<lastmod>2026-12-01T09:30:15Z</lastmod>');
        expect(entryFor('https://www.example.be/en/about')).toContain('<lastmod>2026-11-20T08:00:00Z</lastmod>');
        expect(entryFor('https://www.example.be/')).toMatch(/<\/loc>\n {4}<lastmod>/);
    });

    it('drops lastmod, not the page, for a value that is not a date', () => {
        const entry = entryFor('https://www.example.be/en/news');
        expect(entry).toContain('<loc>');
        expect(entry).not.toContain('<lastmod>');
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

describe('toW3cDateTime', () => {
    it('converts to UTC to the second', () => {
        expect(toW3cDateTime('2026-12-05T11:42:39.999+01:00')).toBe('2026-12-05T10:42:39Z');
        expect(toW3cDateTime('')).toBeUndefined();
    });
});
