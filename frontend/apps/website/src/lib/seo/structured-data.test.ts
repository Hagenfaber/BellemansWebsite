import { describe, expect, it } from 'vitest';
import type { ResolvedPage } from '@/lib/api/types';
import { readGlobals } from '@/lib/site/globals';
import { buildPage, buildSite, IMAGE, SITE_URL } from '@/lib/site/test-fixtures';
import type { StructuredDataNode } from './json-ld';
import { buildStructuredData } from './structured-data';

const LOCATION = {
    id: 'l1',
    values: {
        streetAddress: 'Straat 1',
        postalCode: '1000',
        locality: 'Gemeente',
        region: '',
        country: 'BE',
        latitude: 50.85,
        longitude: 4.35,
        mapUrl: 'https://maps.example/1',
        openingHours: 'Mo-Fr 09:00-17:00',
    },
};

const PERSON = {
    personName: 'Jan Voorbeeld',
    personJobTitle: 'Sportpsycholoog',
    personDescription: 'Begeleidt atleten.',
    personImage: IMAGE,
    personCredentials: [
        { id: 'c1', values: { name: 'Master in de Psychologie' } },
        { id: 'c2', values: { name: ' ' } },
    ],
    personKnowsAbout: [
        { id: 'k1', values: { topic: 'Sportpsychologie' } },
        { id: 'k2', values: { topic: 'Mentale training' } },
    ],
};

const HOME: Partial<ResolvedPage> = {
    isHome: true,
    path: '/',
    seo: { title: 'Voorbeeld', description: 'Welkom', noIndex: false, ogImage: null },
};

type Options = { values?: Record<string, unknown>; page?: Partial<ResolvedPage>; faq?: boolean };

const graphOf = ({ values = { siteName: 'Voorbeeld' }, page = {}, faq = false }: Options = {}) =>
    buildStructuredData({
        site: buildSite(),
        siteUrl: SITE_URL,
        page: buildPage(page),
        globals: readGlobals(values),
        faqEntries: faq ? [{ question: 'Vraag?', answer: 'Antwoord' }] : [],
    })['@graph'];

const typeOf = (node: StructuredDataNode) => (typeof node === 'string' ? node : node['@type']);

const nodeOf = (graph: readonly StructuredDataNode[], id: string) =>
    graph.find((node) => typeof node !== 'string' && node['@id'] === id);

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const PERSON_ID = `${SITE_URL}/#person`;
const PAGE_ID = `${SITE_URL}/over#webpage`;
const BREADCRUMB_ID = `${SITE_URL}/over#breadcrumb`;

describe('buildStructuredData: the graph', () => {
    it('is one @graph with organisation, website, page and breadcrumb', () => {
        const data = buildStructuredData({
            site: buildSite(),
            siteUrl: SITE_URL,
            page: buildPage(),
            globals: readGlobals({ siteName: 'Voorbeeld' }),
        });
        expect(data['@context']).toBe('https://schema.org');
        expect(data['@graph'].map(typeOf)).toEqual(['Organization', 'WebSite', 'WebPage', 'BreadcrumbList']);
    });

    it('leaves the organisation out without an organisation name, and every reference to it', () => {
        const graph = graphOf({ values: {} });
        expect(graph.map(typeOf)).toEqual(['WebSite', 'WebPage', 'BreadcrumbList']);
        expect(JSON.stringify(graph)).not.toContain('#organization');
    });
});

describe('buildStructuredData: organisation and locations', () => {
    it('describes the organisation from the globals and leaves empty fields out', () => {
        const graph = graphOf({ values: { siteName: 'Voorbeeld', contactEmail: 'info@example.be', logo: IMAGE } });
        expect(nodeOf(graph, ORGANIZATION_ID)).toEqual({
            '@type': 'Organization',
            '@id': ORGANIZATION_ID,
            name: 'Voorbeeld',
            url: `${SITE_URL}/`,
            logo: {
                '@type': 'ImageObject',
                '@id': `${SITE_URL}/#logo`,
                url: IMAGE.url,
                contentUrl: IMAGE.url,
                caption: IMAGE.alt,
            },
            image: { '@id': `${SITE_URL}/#logo` },
            email: 'info@example.be',
        });
    });

    it('adds every location with address, geo, opening hours and sameAs links', () => {
        const graph = graphOf({
            values: {
                siteName: 'Voorbeeld',
                organizationType: 'ProfessionalService',
                contactPhone: '+32 1',
                sameAs: [{ id: 's', values: { url: 'https://social.example/voorbeeld' } }],
                locations: [LOCATION],
            },
        });
        expect(nodeOf(graph, ORGANIZATION_ID)).toMatchObject({
            sameAs: ['https://social.example/voorbeeld'],
            telephone: '+32 1',
        });
        expect(nodeOf(graph, `${SITE_URL}/#location-1`)).toEqual({
            '@type': ['LocalBusiness', 'ProfessionalService'],
            '@id': `${SITE_URL}/#location-1`,
            name: 'Voorbeeld',
            url: `${SITE_URL}/`,
            parentOrganization: { '@id': ORGANIZATION_ID },
            telephone: '+32 1',
            address: {
                '@type': 'PostalAddress',
                streetAddress: 'Straat 1',
                addressLocality: 'Gemeente',
                postalCode: '1000',
                addressCountry: 'BE',
            },
            geo: { '@type': 'GeoCoordinates', latitude: 50.85, longitude: 4.35 },
            openingHours: 'Mo-Fr 09:00-17:00',
            hasMap: 'https://maps.example/1',
            areaServed: 'BE',
        });
    });

    it('uses plain LocalBusiness for the base type and omits geo without coordinates', () => {
        const location = { ...LOCATION, values: { ...LOCATION.values, latitude: undefined } };
        const graph = graphOf({ values: { siteName: 'V', organizationType: 'LocalBusiness', locations: [location] } });
        const node = nodeOf(graph, `${SITE_URL}/#location-1`);
        expect(node).toMatchObject({ '@type': 'LocalBusiness' });
        expect(node).not.toHaveProperty('geo');
    });
});

describe('buildStructuredData: person', () => {
    it('describes the founder with credentials and topics, working for the organisation', () => {
        const graph = graphOf({ values: { siteName: 'Voorbeeld', ...PERSON } });
        expect(nodeOf(graph, ORGANIZATION_ID)).toMatchObject({ founder: { '@id': PERSON_ID } });
        expect(nodeOf(graph, PERSON_ID)).toEqual({
            '@type': 'Person',
            '@id': PERSON_ID,
            name: 'Jan Voorbeeld',
            jobTitle: 'Sportpsycholoog',
            description: 'Begeleidt atleten.',
            image: expect.objectContaining({ '@type': 'ImageObject', '@id': `${SITE_URL}/#person-image` }),
            hasCredential: [{ '@type': 'EducationalOccupationalCredential', name: 'Master in de Psychologie' }],
            knowsAbout: ['Sportpsychologie', 'Mentale training'],
            worksFor: { '@id': ORGANIZATION_ID },
        });
    });

    it('has no person and no founder without a person name', () => {
        const graph = graphOf({ values: { ...PERSON, siteName: 'Voorbeeld', personName: '  ' } });
        expect(nodeOf(graph, PERSON_ID)).toBeUndefined();
        expect(nodeOf(graph, ORGANIZATION_ID)).not.toHaveProperty('founder');
    });

    it('keeps the person without an organisation, without worksFor', () => {
        const graph = graphOf({ values: { personName: 'Jan Voorbeeld' } });
        expect(nodeOf(graph, PERSON_ID)).toEqual({ '@type': 'Person', '@id': PERSON_ID, name: 'Jan Voorbeeld' });
    });
});

describe('buildStructuredData: website, page and breadcrumb', () => {
    it('describes the website in every site language, published by the organisation', () => {
        expect(nodeOf(graphOf(), WEBSITE_ID)).toEqual({
            '@type': 'WebSite',
            '@id': WEBSITE_ID,
            url: `${SITE_URL}/`,
            name: 'Voorbeeld',
            inLanguage: ['nl', 'en'],
            publisher: { '@id': ORGANIZATION_ID },
        });
    });

    it('describes the page with its SEO title and description, part of the website', () => {
        expect(nodeOf(graphOf(), PAGE_ID)).toEqual({
            '@type': 'WebPage',
            '@id': PAGE_ID,
            url: `${SITE_URL}/over`,
            name: 'Voorbeeld - Over',
            description: 'Over ons',
            inLanguage: 'nl',
            isPartOf: { '@id': WEBSITE_ID },
            about: { '@id': ORGANIZATION_ID },
            breadcrumb: { '@id': BREADCRUMB_ID },
            dateModified: '2026-12-01T09:00:00Z',
        });
    });

    it('gives the page its share image (else the site default) as primary image', () => {
        const withPageImage = graphOf({
            page: { seo: { title: 't', description: 'd', noIndex: false, ogImage: IMAGE } },
        });
        expect(nodeOf(withPageImage, PAGE_ID)).toMatchObject({
            primaryImageOfPage: { '@type': 'ImageObject', '@id': `${SITE_URL}/over#primaryimage`, url: IMAGE.url },
        });
        const siteImage = { ...IMAGE, url: 'https://media.example/default.webp' };
        const withSiteImage = graphOf({ values: { siteName: 'V', ogImage: siteImage } });
        expect(nodeOf(withSiteImage, PAGE_ID)).toMatchObject({ primaryImageOfPage: { url: siteImage.url } });
        const withLogoOnly = graphOf({ values: { siteName: 'V', logo: IMAGE } });
        expect(nodeOf(withLogoOnly, PAGE_ID)).not.toHaveProperty('primaryImageOfPage');
    });

    it('makes the page an FAQPage with its questions when it answers any', () => {
        expect(nodeOf(graphOf({ faq: true }), PAGE_ID)).toMatchObject({
            '@type': 'FAQPage',
            mainEntity: [
                { '@type': 'Question', name: 'Vraag?', acceptedAnswer: { '@type': 'Answer', text: 'Antwoord' } },
            ],
        });
    });

    it('leads from home, named after the site, to the page, named as the navigation names it', () => {
        expect(nodeOf(graphOf(), BREADCRUMB_ID)).toEqual({
            '@type': 'BreadcrumbList',
            '@id': BREADCRUMB_ID,
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Voorbeeld', item: `${SITE_URL}/` },
                { '@type': 'ListItem', position: 2, name: 'Over', item: `${SITE_URL}/over` },
            ],
        });
    });

    it('uses the language home and the SEO title for a page outside the navigation', () => {
        const graph = graphOf({ page: { language: 'en', path: '/en/x' } });
        expect(nodeOf(graph, `${SITE_URL}/en/x#breadcrumb`)).toMatchObject({
            itemListElement: [
                { position: 1, item: `${SITE_URL}/en` },
                { position: 2, name: 'Voorbeeld - Over', item: `${SITE_URL}/en/x` },
            ],
        });
    });

    it('has no breadcrumb on the home page', () => {
        const graph = graphOf({ page: HOME });
        expect(graph.map(typeOf)).not.toContain('BreadcrumbList');
        expect(nodeOf(graph, `${SITE_URL}/#webpage`)).not.toHaveProperty('breadcrumb');
    });
});
