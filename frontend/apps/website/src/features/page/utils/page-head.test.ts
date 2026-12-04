import { notFound } from '@tanstack/react-router';
import { describe, expect, it } from 'vitest';
import { collectFaqEntries } from '@/features/sections/utils';
import { buildPageData, buildSite, SITE_URL } from '@/lib/site/test-fixtures';
import { previewRouteHead, publicRouteHead } from './page-head';

const FAQ_SECTION = {
    id: 'f',
    type: 'faq',
    values: {
        items: [
            { id: 'q1', values: { question: 'Wat kost het?', answer: 'Op **aanvraag**.' } },
            { id: 'q2', values: { question: 'Online?', answer: 'Ja.' } },
        ],
    },
};

const titles = (head: ReturnType<typeof publicRouteHead>) =>
    head.meta.flatMap((meta) => (meta.title ? [meta.title] : []));
const robots = (head: ReturnType<typeof publicRouteHead>) => head.meta.filter((meta) => meta.name === 'robots');

describe('collectFaqEntries', () => {
    it('collects the questions of every FAQ section and ignores other sections', () => {
        const sections = [{ id: 'r', type: 'richText', values: { body: 'x' } }, FAQ_SECTION, FAQ_SECTION];
        expect(collectFaqEntries(sections).map((entry) => entry.question)).toEqual([
            'Wat kost het?',
            'Online?',
            'Wat kost het?',
            'Online?',
        ]);
    });
});

describe('publicRouteHead', () => {
    it('describes the loaded page and adds FAQ JSON-LD for its FAQ sections', () => {
        const head = publicRouteHead(buildPageData({ sections: [FAQ_SECTION] }), undefined);
        expect(titles(head)).toEqual(['Voorbeeld - Over']);
        expect(head.scripts.some((script) => String(script.children).includes('"FAQPage"'))).toBe(true);
    });

    it('gives a 404 the not-found title from the chrome its error carries', () => {
        const head = publicRouteHead(undefined, notFound({ data: { site: buildSite(), siteUrl: SITE_URL } }));
        expect(titles(head)).toEqual(['Pagina niet gevonden']);
        expect(robots(head)).toHaveLength(1);
    });

    it('is empty when the API is unavailable', () => {
        expect(publicRouteHead(undefined, new Error('down'))).toEqual({ meta: [], links: [], scripts: [] });
    });
});

const hasAnalytics = (head: ReturnType<typeof publicRouteHead>) =>
    head.scripts.some((script) => String(script.src ?? '').includes('googletagmanager'));

describe('analytics', () => {
    it('loads the site analytics on live pages and 404s, never in a preview', () => {
        expect(hasAnalytics(publicRouteHead(buildPageData(), undefined))).toBe(true);
        expect(
            hasAnalytics(publicRouteHead(undefined, notFound({ data: { site: buildSite(), siteUrl: SITE_URL } }))),
        ).toBe(true);
        const preview = { adminOrigin: 'http://localhost:3001', token: 't', path: '/over' };
        expect(hasAnalytics(previewRouteHead({ ...preview, kind: 'page', data: buildPageData() }))).toBe(false);
    });
});

describe('previewRouteHead', () => {
    const context = { adminOrigin: 'http://localhost:3001', token: 't', path: '/over' };

    it('never lets a preview be indexed', () => {
        expect(robots(previewRouteHead({ ...context, kind: 'page', data: buildPageData() }))).toEqual([
            { name: 'robots', content: 'noindex' },
        ]);
        expect(robots(previewRouteHead({ ...context, kind: 'unauthorized' }))).toHaveLength(1);
        expect(robots(previewRouteHead(undefined))).toHaveLength(1);
    });
});
