import { describe, expect, it } from 'vitest';
import { readGlobals } from '@/lib/site/globals';
import { buildPageData, IMAGE } from '@/lib/site/test-fixtures';
import { buildNotFoundHead, buildPageHead, type HeadTags, withNoIndex } from './head';

const globals = readGlobals(buildPageData().site.globals);

const metaContent = (head: HeadTags, attribute: 'name' | 'property', value: string) =>
    head.meta.find((meta) => meta[attribute] === value)?.content;

const jsonLdGraphs = (head: HeadTags) =>
    head.scripts
        .filter((script) => script.type === 'application/ld+json')
        .map((script) => JSON.parse(String(script.children)));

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

    it('adds exactly one JSON-LD graph, the questions in it when the page has any', () => {
        const [plain, ...others] = jsonLdGraphs(buildPageHead(buildPageData(), globals));
        expect(others).toEqual([]);
        const types = plain['@graph'].map((node: { '@type': string }) => node['@type']);
        expect(types).toEqual(['Organization', 'WebSite', 'WebPage', 'BreadcrumbList']);
        expect(plain['@graph'][0]).toMatchObject({ email: 'info@example.be', url: 'https://www.example.be/' });

        const withFaq = buildPageHead({ ...buildPageData(), faqEntries: [{ question: 'Q?', answer: 'A' }] }, globals);
        const [graph] = jsonLdGraphs(withFaq);
        expect(graph['@graph']).toContainEqual(expect.objectContaining({ '@type': 'FAQPage' }));
    });

    it('escapes < in the JSON-LD so CMS text cannot close the script element', () => {
        const head = buildPageHead(
            buildPageData({ seo: { title: '</script><b>', description: 'd', noIndex: false, ogImage: null } }),
            globals,
        );
        const json = String(head.scripts[0]?.children);
        expect(json).not.toContain('</script>');
        expect(JSON.parse(json)['@graph']).toContainEqual(expect.objectContaining({ name: '</script><b>' }));
    });
});

describe('buildPageHead: blog', () => {
    const POST = {
        kind: 'post' as const,
        path: '/en/blog/the-role',
        post: {
            date: '2025-01-15',
            coverImage: IMAGE,
            blog: { pageId: '44444444-4444-4444-8444-444444444444', title: 'Blog', path: '/en/blog' },
        },
        dateModified: '2026-12-05T10:00:00Z',
    };
    const feedLinks = (head: HeadTags) => head.links.filter((link) => link.type === 'application/rss+xml');

    it('announces the language feed on posts and on pages listing posts, nowhere else', () => {
        expect(feedLinks(buildPageHead(buildPageData(POST, 'en'), globals))).toEqual([
            {
                rel: 'alternate',
                type: 'application/rss+xml',
                title: 'Voorbeeld',
                href: 'https://www.example.be/en/rss.xml',
            },
        ]);
        const blog = buildPageHead({ ...buildPageData({ path: '/blog' }), listedPosts: [] }, globals);
        expect(feedLinks(blog).map((link) => link.href)).toEqual(['https://www.example.be/rss.xml']);
        expect(feedLinks(buildPageHead(buildPageData(), globals))).toEqual([]);
    });

    it('shares a post as an article with its dates and cover', () => {
        const head = buildPageHead(buildPageData(POST, 'en'), globals);
        expect(metaContent(head, 'property', 'og:type')).toBe('article');
        expect(metaContent(head, 'property', 'article:published_time')).toBe('2025-01-15');
        expect(metaContent(head, 'property', 'article:modified_time')).toBe('2026-12-05T10:00:00Z');
        expect(metaContent(head, 'property', 'og:image')).toBe(IMAGE.url);
        expect(metaContent(buildPageHead(buildPageData(), globals), 'property', 'og:type')).toBe('website');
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
