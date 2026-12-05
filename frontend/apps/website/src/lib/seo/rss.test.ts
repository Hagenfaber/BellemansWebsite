import { describe, expect, it } from 'vitest';
import { DUTCH, ENGLISH, LANGUAGES, SITE_URL } from '@/lib/site/test-fixtures';
import { buildRssXml, feedLanguage, toRfc822Date } from './rss';

const FEED = {
    title: 'Voorbeeld',
    description: 'Artikels over <sport> & psychologie',
    posts: [
        { title: 'Nieuw & fris', path: '/blog/nieuw', date: '2025-03-01', excerpt: 'Het nieuwste' },
        { title: 'Ouder', path: '/blog/ouder', date: '2025-01-15', excerpt: '' },
    ],
};

describe('buildRssXml', () => {
    const xml = buildRssXml({ siteUrl: SITE_URL, language: 'nl', defaultLanguage: 'nl', feed: FEED });

    it('is an RSS 2.0 channel that links itself', () => {
        expect(xml).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>\n<rss version="2.0" xmlns:atom=/);
        expect(xml).toContain('<link>https://www.example.be/</link>');
        expect(xml).toContain(
            '<atom:link href="https://www.example.be/rss.xml" rel="self" type="application/rss+xml"/>',
        );
        expect(xml).toContain('<language>nl</language>');
        expect(xml).toContain('<lastBuildDate>Sat, 01 Mar 2025 00:00:00 GMT</lastBuildDate>');
    });

    it('escapes texts', () => {
        expect(xml).toContain('<description>Artikels over &lt;sport&gt; &amp; psychologie</description>');
        expect(xml).toContain('<title>Nieuw &amp; fris</title>');
    });

    it('lists every post in order with an absolute permalink, date and teaser', () => {
        expect(xml.indexOf('/blog/nieuw')).toBeLessThan(xml.indexOf('/blog/ouder'));
        expect(xml).toContain('<guid isPermaLink="true">https://www.example.be/blog/nieuw</guid>');
        expect(xml).toContain('<pubDate>Wed, 15 Jan 2025 00:00:00 GMT</pubDate>');
        expect(xml).toContain('<description>Het nieuwste</description>');
        expect(xml.match(/<item>/g)).toHaveLength(2);
        expect(xml.match(/<description>/g)).toHaveLength(2);
    });

    it('uses the language prefix for another language', () => {
        const english = buildRssXml({ siteUrl: SITE_URL, language: 'en', defaultLanguage: 'nl', feed: FEED });
        expect(english).toContain('<link>https://www.example.be/en</link>');
        expect(english).toContain('href="https://www.example.be/en/rss.xml"');
    });

    it('is a valid empty channel without posts', () => {
        const empty = buildRssXml({
            siteUrl: SITE_URL,
            language: 'nl',
            defaultLanguage: 'nl',
            feed: { ...FEED, posts: [] },
        });
        expect(empty).not.toContain('<item>');
        expect(empty).not.toContain('lastBuildDate');
        expect(empty).toContain('</channel>');
    });
});

describe('feedLanguage', () => {
    it('serves the default language without prefix and other published languages with theirs', () => {
        expect(feedLanguage(LANGUAGES, undefined)).toBe(DUTCH);
        expect(feedLanguage(LANGUAGES, 'en')).toBe(ENGLISH);
    });

    it('has no feed for the default language prefix or an unknown one', () => {
        expect(feedLanguage(LANGUAGES, 'nl')).toBeUndefined();
        expect(feedLanguage(LANGUAGES, 'fr')).toBeUndefined();
    });
});

describe('toRfc822Date', () => {
    it('is undefined for a value that is not a date', () => {
        expect(toRfc822Date('morgen')).toBeUndefined();
    });
});
