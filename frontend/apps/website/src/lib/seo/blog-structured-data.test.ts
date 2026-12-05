import { describe, expect, it } from 'vitest';
import type { ResolvedPage } from '@/lib/api/types';
import type { ListedPost } from '@/lib/blog/posts';
import { readGlobals } from '@/lib/site/globals';
import { buildPage, buildSite, IMAGE, SITE_URL } from '@/lib/site/test-fixtures';
import type { StructuredDataNode } from './json-ld';
import { buildStructuredData } from './structured-data';

const POST_PATH = '/blog/de-rol';
const POST_URL = `${SITE_URL}${POST_PATH}`;
const BLOG_URL = `${SITE_URL}/blog`;

const POST: Partial<ResolvedPage> = {
    kind: 'post',
    path: POST_PATH,
    seo: { title: 'De rol | Voorbeeld', description: 'Over de rol', noIndex: false, ogImage: null },
    post: {
        date: '2025-01-15',
        coverImage: IMAGE,
        blog: { pageId: '44444444-4444-4444-8444-444444444444', title: 'Blog', path: '/blog' },
    },
    dateModified: '2026-12-05T10:00:00Z',
    sections: [{ id: 's1', type: 'article', values: { title: 'De rol van sportpsychologie', blocks: [] } }],
};

const BLOG_PAGE: Partial<ResolvedPage> = {
    path: '/blog',
    seo: { title: 'Voorbeeld - Blog', description: 'Artikels', noIndex: false, ogImage: null },
};

const LISTED: ListedPost[] = [
    { id: 'p1', title: 'De rol', path: POST_PATH, date: '2025-01-15', excerpt: 'Kort', coverImage: IMAGE },
];

type Options = { page: Partial<ResolvedPage>; values?: Record<string, unknown>; listedPosts?: ListedPost[] };

const graphOf = ({ page, values = { siteName: 'Voorbeeld' }, listedPosts }: Options) =>
    buildStructuredData({
        site: buildSite(),
        siteUrl: SITE_URL,
        page: buildPage(page),
        globals: readGlobals(values),
        listedPosts,
    })['@graph'];

const typeOf = (node: StructuredDataNode) => (typeof node === 'string' ? node : node['@type']);

const nodeOfType = (graph: readonly StructuredDataNode[], type: string) =>
    graph.find((node) => typeof node !== 'string' && node['@type'] === type) as Record<string, unknown> | undefined;

describe('buildStructuredData: a post', () => {
    it('adds a BlogPosting and its Blog to the graph', () => {
        expect(graphOf({ page: POST }).map(typeOf)).toEqual([
            'Organization',
            'WebSite',
            'WebPage',
            'BreadcrumbList',
            'Blog',
            'BlogPosting',
        ]);
    });

    it('describes the post: headline from its article, dates, cover, page and blog', () => {
        const posting = nodeOfType(graphOf({ page: POST }), 'BlogPosting');
        expect(posting).toMatchObject({
            '@id': `${POST_URL}#blogposting`,
            headline: 'De rol van sportpsychologie',
            description: 'Over de rol',
            url: POST_URL,
            datePublished: '2025-01-15',
            dateModified: '2026-12-05T10:00:00Z',
            image: { '@type': 'ImageObject', url: IMAGE.url },
            mainEntityOfPage: { '@id': `${POST_URL}#webpage` },
            inLanguage: 'nl',
            isPartOf: { '@id': `${BLOG_URL}#blog` },
            publisher: { '@id': `${SITE_URL}/#organization` },
            author: { '@id': `${SITE_URL}/#organization` },
        });
        expect(nodeOfType(graphOf({ page: POST }), 'Blog')).toEqual({
            '@type': 'Blog',
            '@id': `${BLOG_URL}#blog`,
            name: 'Blog',
            url: BLOG_URL,
        });
    });

    it('is written by the person when the site names one', () => {
        const posting = nodeOfType(
            graphOf({ page: POST, values: { siteName: 'V', personName: 'Jan' } }),
            'BlogPosting',
        );
        expect(posting?.author).toEqual({ '@id': `${SITE_URL}/#person` });
    });

    it('falls back to the share image and the SEO title', () => {
        const page = {
            ...POST,
            sections: [],
            post: {
                date: '2025-01-15',
                blog: { pageId: '44444444-4444-4444-8444-444444444444', title: 'Blog', path: '/blog' },
            },
        };
        const posting = nodeOfType(graphOf({ page, values: { siteName: 'V', ogImage: IMAGE } }), 'BlogPosting');
        expect(posting?.headline).toBe('De rol | Voorbeeld');
        expect(posting?.image).toMatchObject({ url: IMAGE.url });
    });

    it('has the trail home → blog → post', () => {
        const breadcrumb = nodeOfType(graphOf({ page: POST }), 'BreadcrumbList');
        expect(breadcrumb?.itemListElement).toEqual([
            { '@type': 'ListItem', position: 1, name: 'Voorbeeld', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: BLOG_URL },
            { '@type': 'ListItem', position: 3, name: 'De rol van sportpsychologie', item: POST_URL },
        ]);
    });
});

describe('buildStructuredData: a blog page', () => {
    it('is a CollectionPage about its Blog, which lists the posts', () => {
        const graph = graphOf({ page: BLOG_PAGE, listedPosts: LISTED });
        expect(graph.map(typeOf)).toEqual(['Organization', 'WebSite', 'CollectionPage', 'BreadcrumbList', 'Blog']);
        expect(nodeOfType(graph, 'CollectionPage')?.mainEntity).toEqual({ '@id': `${BLOG_URL}#blog` });
        expect(nodeOfType(graph, 'Blog')).toMatchObject({
            '@id': `${BLOG_URL}#blog`,
            name: 'Voorbeeld - Blog',
            url: BLOG_URL,
            isPartOf: { '@id': `${SITE_URL}/#website` },
            blogPost: [
                {
                    '@type': 'BlogPosting',
                    '@id': `${POST_URL}#blogposting`,
                    headline: 'De rol',
                    url: POST_URL,
                    datePublished: '2025-01-15',
                },
            ],
        });
    });

    it('stays a blog without posts yet', () => {
        expect(graphOf({ page: BLOG_PAGE, listedPosts: [] }).map(typeOf)).toContain('CollectionPage');
    });

    it('is not a blog when its list shows posts of another blog, nor on the home page', () => {
        const elsewhere = graphOf({ page: { path: '/over' }, listedPosts: LISTED }).map(typeOf);
        expect(elsewhere).toEqual(['Organization', 'WebSite', 'WebPage', 'BreadcrumbList']);

        const home = graphOf({ page: { isHome: true, path: '/' }, listedPosts: LISTED }).map(typeOf);
        expect(home).toEqual(['Organization', 'WebSite', 'WebPage']);
    });
});
