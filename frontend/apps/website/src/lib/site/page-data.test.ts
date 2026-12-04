import { notFound } from '@tanstack/react-router';
import { describe, expect, it } from 'vitest';
import { isSiteData, languageOf } from './page-data';
import { buildPageData, buildSite, SITE_URL } from './test-fixtures';

describe('isSiteData', () => {
    it('accepts site and page data and rejects anything else', () => {
        expect(isSiteData({ site: buildSite(), siteUrl: SITE_URL })).toBe(true);
        expect(isSiteData(buildPageData())).toBe(true);
        expect(isSiteData({ siteUrl: SITE_URL })).toBe(false);
        expect(isSiteData(undefined)).toBe(false);
    });
});

describe('languageOf', () => {
    it('reads the language of page data, preview results and not-found errors', () => {
        expect(languageOf(buildPageData({}, 'en'))).toBe('en');
        expect(languageOf({ kind: 'page', data: buildPageData({}, 'en') })).toBe('en');
        expect(languageOf(notFound({ data: { site: buildSite('en'), siteUrl: SITE_URL } }))).toBe('en');
    });

    it('is undefined without site data', () => {
        expect(languageOf(new Error('down'))).toBeUndefined();
        expect(languageOf({ kind: 'unauthorized' })).toBeUndefined();
    });
});
