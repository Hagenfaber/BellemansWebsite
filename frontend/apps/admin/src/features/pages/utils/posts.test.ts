import { describe, expect, it } from 'vitest';
import { fixtureContentModel } from '@/features/content-model/utils';
import type { PageDocument } from '@/features/editor/types';
import { emptyLocalized } from '@/features/editor/utils';
import { diffPages } from './page-diff';
import { validatePage } from './page-validation';
import {
    blogPageCandidates,
    byPostDate,
    defaultBlogPage,
    isPost,
    pathInLanguage,
    postCounts,
    postPath,
    postsOf,
    slugNeighbours,
    todayIso,
} from './posts';

const localized = (nl: string, en?: string) => ({
    nl: { slug: nl, published: true },
    ...(en === undefined ? {} : { en: { slug: en, published: true } }),
});

const home = { id: 'home', isHome: true, kind: 'page', parentId: null, localized: localized('', '') };
const about = { id: 'about', isHome: false, kind: 'page', parentId: null, localized: localized('over', 'about') };
const blog = { id: 'blog', isHome: false, kind: 'page', parentId: null, localized: localized('blog', 'blog') };
const first = {
    id: 'first',
    isHome: false,
    kind: 'post',
    parentId: 'blog',
    post: { date: '2025-01-15' },
    localized: localized('de-rol', 'the-role'),
};
const second = {
    id: 'second',
    isHome: false,
    kind: 'post',
    parentId: 'blog',
    post: { date: '2025-03-01' },
    localized: localized('tweede'),
};
const pages = [home, about, blog, first, second];

describe('blog pages and posts', () => {
    it('tells posts from pages and counts the posts per blog page', () => {
        expect(pages.filter(isPost).map((page) => page.id)).toEqual(['first', 'second']);
        expect(postsOf(pages, 'blog').map((page) => page.id)).toEqual(['first', 'second']);
        expect([...postCounts(pages)]).toEqual([['blog', 2]]);
    });

    it('offers every ordinary page except home as a blog page', () => {
        expect(blogPageCandidates(pages).map((page) => page.id)).toEqual(['about', 'blog']);
    });

    it('preselects the asked blog page, else the only one with posts, else the only candidate', () => {
        expect(defaultBlogPage(pages, 'about')).toBe('about');
        expect(defaultBlogPage(pages, 'first')).toBe('blog');
        expect(defaultBlogPage(pages)).toBe('blog');
        expect(defaultBlogPage([home, about, blog])).toBeUndefined();
        expect(defaultBlogPage([home, blog])).toBe('blog');
    });
});

describe('post paths', () => {
    it("puts a post under its blog page's path in each language", () => {
        expect(pathInLanguage(pages, 'first', 'nl', 'nl')).toBe('/blog/de-rol');
        expect(pathInLanguage(pages, 'first', 'en', 'nl')).toBe('/en/blog/the-role');
        expect(pathInLanguage(pages, 'about', 'en', 'nl')).toBe('/en/about');
        expect(pathInLanguage(pages, 'home', 'en', 'nl')).toBe('/en');
    });

    it('falls back to the default-language slug and is undefined for an unknown page or blog page', () => {
        expect(pathInLanguage(pages, 'second', 'en', 'nl')).toBe('/en/blog/tweede');
        expect(pathInLanguage(pages, 'missing', 'nl', 'nl')).toBeUndefined();
        expect(pathInLanguage([first], 'first', 'nl', 'nl')).toBeUndefined();
    });

    it('joins a blog path and a slug without a double slash', () => {
        expect(postPath('/en/blog/', 'x')).toBe('/en/blog/x');
    });
});

describe('slugNeighbours', () => {
    it('compares a post with its sibling posts and a page with the other pages', () => {
        expect(slugNeighbours(pages, first).map((page) => page.id)).toEqual(['second']);
        expect(slugNeighbours(pages, about).map((page) => page.id)).toEqual(['home', 'blog']);
    });
});

describe('byPostDate and todayIso', () => {
    it('sorts newest first, the same date by title', () => {
        const third = { ...second, id: 'third', localized: localized('aaa') };
        const sorted = byPostDate([first, second, third], (page) => page.localized.nl.slug);

        expect(sorted.map((page) => page.id)).toEqual(['third', 'second', 'first']);
    });

    it("gives today's local date", () => {
        expect(todayIso(new Date(2026, 11, 5, 23, 59))).toBe('2026-12-05');
    });
});

describe('validatePage and diffPages for a post', () => {
    const model = fixtureContentModel();
    const post = (overrides: Partial<PageDocument> = {}): PageDocument => ({
        showInNavigation: false,
        localized: { nl: { ...emptyLocalized('de-rol', 'De rol'), published: true } },
        sections: [],
        post: { date: '2025-01-15', coverImage: null },
        ...overrides,
    });
    const context = {
        model,
        defaultLanguage: 'nl',
        isHome: false,
        isPost: true,
        languageCodes: ['nl', 'en'],
        takenSlugs: () => ['de-rol'],
    };

    it('needs a date, keeps the excerpt within 300 characters and names a sibling slug clash', () => {
        const document = post({
            post: { date: '', coverImage: null },
            localized: { nl: { ...emptyLocalized('de-rol', 'De rol'), excerpt: 'x'.repeat(301) } },
        });

        const issues = validatePage(document, context);

        expect(issues.map((issue) => `${issue.code}@${issue.path}`)).toEqual([
            'slug.duplicate@localized.nl.slug',
            'post.dateRequired@post.date',
            'excerpt.tooLong@localized.nl.excerpt',
        ]);
        expect(issues[0]?.message).toBe('Een ander artikel op deze blogpagina gebruikt deze slug al in deze taal.');
    });

    it('does not check post fields on an ordinary page', () => {
        const issues = validatePage(post({ post: null }), { ...context, isPost: false, takenSlugs: () => [] });

        expect(issues).toEqual([]);
    });

    it('lists a changed date, cover image and excerpt', () => {
        const before = post();
        const after = post({
            post: { date: '2025-02-01', coverImage: { mediaId: 'm1', alt: 'Cover' } },
            localized: { nl: { ...emptyLocalized('de-rol', 'De rol'), published: true, excerpt: 'Kort.' } },
        });

        const changes = diffPages(before, after, model, { pageLabel: () => undefined, languages: ['nl'] });

        expect(changes.map((change) => [change.label, change.before, change.after])).toEqual([
            ['Datum van het artikel', '2025-01-15', '2025-02-01'],
            ['Omslagafbeelding', '—', 'Afbeelding (Cover)'],
            ['Samenvatting', '—', 'Kort.'],
        ]);
    });
});
