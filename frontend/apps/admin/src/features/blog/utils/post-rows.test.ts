import { describe, expect, it } from 'vitest';
import type { PageSummary } from '@/features/pages/types';
import { blogFilterOptions, postRows } from './post-rows';

const page = (id: string, label: string, extra: Partial<PageSummary> = {}): PageSummary => ({
    id,
    isHome: false,
    kind: 'page',
    sortOrder: 0,
    showInNavigation: true,
    localized: { nl: { slug: id, navigationLabel: label, published: true } },
    status: 'published',
    draftUpdatedAt: '2026-01-01T00:00:00Z',
    draftUpdatedBy: 'admin',
    ...extra,
});

const post = (id: string, label: string, parentId: string, date: string) =>
    page(id, label, { kind: 'post', parentId, post: { date, coverImage: null } });

const pages = [
    page('blog', 'Blog'),
    page('nieuws', 'Nieuws'),
    page('over', 'Over'),
    post('a', 'Oud', 'blog', '2025-01-15'),
    post('b', 'Nieuw', 'blog', '2025-06-01'),
    post('c', 'Persbericht', 'nieuws', '2025-03-01'),
];

describe('postRows', () => {
    it('lists every post newest first with its blog page', () => {
        expect(postRows(pages, 'nl').map((row) => [row.title, row.blogTitle])).toEqual([
            ['Nieuw', 'Blog'],
            ['Persbericht', 'Nieuws'],
            ['Oud', 'Blog'],
        ]);
    });

    it("lists only one blog page's posts when filtered", () => {
        expect(postRows(pages, 'nl', 'nieuws').map((row) => row.post.id)).toEqual(['c']);
        expect(postRows(pages, 'nl', 'over')).toEqual([]);
    });
});

describe('blogFilterOptions', () => {
    it('offers the pages with posts, and the one filtered on', () => {
        expect(blogFilterOptions(pages, 'nl').map((option) => option.title)).toEqual(['Blog', 'Nieuws']);
        expect(blogFilterOptions(pages, 'nl', 'over').map((option) => option.title)).toEqual([
            'Blog',
            'Nieuws',
            'Over',
        ]);
    });
});
