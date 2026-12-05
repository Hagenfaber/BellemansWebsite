import { describe, expect, it } from 'vitest';
import { IMAGE } from '@/lib/site/test-fixtures';
import { formatPostDate, parsePostDate, postMetaOf, readListedPosts } from './posts';

const BLOG = { pageId: '44444444-4444-4444-8444-444444444444', title: 'Blog', path: '/blog' };

describe('postMetaOf', () => {
    it('reads date, cover and blog of a post', () => {
        expect(postMetaOf({ kind: 'post', post: { date: '2025-01-15', coverImage: IMAGE, blog: BLOG } })).toEqual({
            date: '2025-01-15',
            coverImage: IMAGE,
            blog: { title: 'Blog', path: '/blog' },
        });
    });

    it('is undefined for an ordinary page, even one carrying post data', () => {
        expect(postMetaOf({ kind: 'page' })).toBeUndefined();
        expect(postMetaOf({ kind: 'page', post: { date: '2025-01-15', blog: BLOG } })).toBeUndefined();
        expect(postMetaOf({ kind: 'post', post: null })).toBeUndefined();
    });

    it('drops a cover that is not an image', () => {
        expect(
            postMetaOf({ kind: 'post', post: { date: '2025-01-15', coverImage: null, blog: BLOG } })?.coverImage,
        ).toBe(undefined);
    });
});

describe('readListedPosts', () => {
    it('reads the posts a postList section carries and skips broken entries', () => {
        const posts = readListedPosts({
            posts: [
                { id: 'p1', title: 'Een', path: '/blog/een', date: '2025-02-01', excerpt: 'Kort', coverImage: IMAGE },
                { id: 'p2', title: 'Twee', path: '/blog/twee', date: '2025-01-01', excerpt: null, coverImage: null },
                { id: 'p3', title: 'Zonder pad' },
                'rommel',
            ],
        });

        expect(posts).toEqual([
            { id: 'p1', title: 'Een', path: '/blog/een', date: '2025-02-01', excerpt: 'Kort', coverImage: IMAGE },
            { id: 'p2', title: 'Twee', path: '/blog/twee', date: '2025-01-01', excerpt: '', coverImage: undefined },
        ]);
    });

    it('is empty without posts', () => {
        expect(readListedPosts({})).toEqual([]);
        expect(readListedPosts({ posts: 'x' })).toEqual([]);
    });
});

describe('post dates', () => {
    it('parses YYYY-MM-DD at UTC midnight and rejects anything else', () => {
        expect(parsePostDate('2025-01-15')?.toISOString()).toBe('2025-01-15T00:00:00.000Z');
        expect(parsePostDate('15/01/2025')).toBeUndefined();
        expect(parsePostDate('')).toBeUndefined();
    });

    it('formats a date as readers of the language write it', () => {
        expect(formatPostDate('2025-01-15', 'nl')).toBe('15 januari 2025');
        expect(formatPostDate('2025-01-15', 'en')).toBe('January 15, 2025');
    });

    it('keeps a value that is not a date as it is', () => {
        expect(formatPostDate('binnenkort', 'nl')).toBe('binnenkort');
    });
});
