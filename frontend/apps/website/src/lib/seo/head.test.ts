import { describe, expect, it } from 'vitest';
import { readGlobals } from '@/lib/site/globals';
import { buildPageData, IMAGE } from '@/lib/site/test-fixtures';
import { buildNotFoundHead, buildPageHead, type HeadTags, withNoIndex } from './head';

const globals = readGlobals(buildPageData().site.globals);

const metaContent = (head: HeadTags, attribute: 'name' | 'property', value: string) =>
    head.meta.find((meta) => meta[attribute] === value)?.content;

const jsonLdTypes = (head: HeadTags) =>
    head.scripts.map((script) => {
        const data = JSON.parse(String(script.children));
        return data['@type'] ?? data['@graph'][0]['@type'];
    });

describe('buildPageHead', () => {
    it('describes a page with canonical, alternates and x-default', () => {
        const head = buildPageHead(buildPageData(), globals);

        expect(head.meta).toContainEqual({ title: 'Voorbeeld - Over' });
        expect(metaContent(head, 'name', 'description')).toBe('Over ons');
        expect(metaContent(head, 'property', 'og:locale')).toBe('nl_BE');
        expect(metaContent(head, 'property', 'og:url')).toBe('https://www.example.be/over');
        expect(head.links).toEqual([
            { rel: 'canonical', href: 'https://www.example.be/over' },
            { rel: 'alternate', hrefLang: 'nl', href: 'https://www.example.be/over' },
            { rel: 'alternate', hrefLang: 'en', href: 'https://www.example.be/en/over' },
            { rel: 'alternate', hrefLang: 'x-default', href: 'https://www.example.be/over' },
        ]);
        expect(metaContent(head, 'name', 'robots')).toBeUndefined();
    });

    it('uses the English URL as canonical on the English page', () => {
        const head = buildPageHead(buildPageData({ path: '/en/over' }, 'en'), globals);
        expect(head.links[0]).toEqual({ rel: 'canonical', href: 'https://www.example.be/en/over' });
    });

    it('lists only published alternates and omits x-default without a default-language version', () => {
        const head = buildPageHead(
            buildPageData({ path: '/en/x', alternates: [{ language: 'en', href: '/en/x' }] }, 'en'),
            globals,
        );
        expect(head.links.map((link) => link.hrefLang).filter(Boolean)).toEqual(['en']);
    });

    it('uses the page share image, else the site default, else the logo, else none', () => {
        expect(metaContent(buildPageHead(buildPageData(), globals), 'property', 'og:image')).toBeUndefined();
        const logo = { ...IMAGE, url: 'https://media.example/logo.png' };
        const withLogo = readGlobals({ ...buildPageData().site.globals, logo });
        expect(metaContent(buildPageHead(buildPageData(), withLogo), 'property', 'og:image')).toBe(logo.url);
        const withImage = buildPageHead(
            buildPageData({ seo: { title: 't', description: 'd', noIndex: false, ogImage: IMAGE } }),
            globals,
        );
        expect(metaContent(withImage, 'property', 'og:image')).toBe(IMAGE.url);
        expect(metaContent(withImage, 'property', 'og:image:alt')).toBe(IMAGE.alt);
    });

    it('marks noindex pages', () => {
        const head = buildPageHead(
            buildPageData({ seo: { title: 't', description: 'd', noIndex: true, ogImage: null } }),
            globals,
        );
        expect(metaContent(head, 'name', 'robots')).toBe('noindex');
    });

    it('adds organisation JSON-LD with the globals and FAQ JSON-LD when the page has questions', () => {
        const plain = buildPageHead(buildPageData(), globals);
        expect(jsonLdTypes(plain)).toEqual(['Organization']);
        const organization = JSON.parse(String(plain.scripts[0]?.children))['@graph'][0];
        expect(organization).toMatchObject({ email: 'info@example.be', url: 'https://www.example.be/' });

        const withFaq = buildPageHead({ ...buildPageData(), faqEntries: [{ question: 'Q?', answer: 'A' }] }, globals);
        expect(jsonLdTypes(withFaq)).toEqual(['Organization', 'FAQPage']);
    });
});

describe('buildNotFoundHead and withNoIndex', () => {
    it('gives the 404 its title and noindex', () => {
        expect(buildNotFoundHead(globals).meta).toEqual([
            { title: 'Pagina niet gevonden' },
            { name: 'robots', content: 'noindex' },
        ]);
    });

    it('forces exactly one noindex on previews', () => {
        const head = withNoIndex(
            buildPageHead(
                buildPageData({ seo: { title: 't', description: 'd', noIndex: true, ogImage: null } }),
                globals,
            ),
        );
        expect(head.meta.filter((meta) => meta.name === 'robots')).toEqual([{ name: 'robots', content: 'noindex' }]);
    });
});
