import { describe, expect, it } from 'vitest';
import { IMAGE } from '@/lib/site/test-fixtures';
import { collectListedPosts } from './listed-posts';
import { readPostList } from './section-readers';

const post = (index: number) => ({
    id: `p${index}`,
    title: `Artikel ${index}`,
    path: `/blog/artikel-${index}`,
    date: `2025-01-0${index}`,
    excerpt: '',
    coverImage: index === 1 ? IMAGE : null,
});

describe('readPostList', () => {
    it('reads texts, background and the resolved posts', () => {
        const list = readPostList({
            background: 'surface',
            title: 'Blog',
            intro: 'Artikels',
            readMoreLabel: 'Lees meer',
            emptyText: 'Nog niets',
            posts: [post(2), post(1)],
        });
        expect(list).toMatchObject({ background: 'surface', title: 'Blog', readMoreLabel: 'Lees meer' });
        expect(list.posts.map((item) => item.id)).toEqual(['p2', 'p1']);
        expect(list.posts[1]?.coverImage).toEqual(IMAGE);
    });

    it('keeps to the limit and falls back to defaults', () => {
        expect(readPostList({ limit: 1, posts: [post(2), post(1)] }).posts).toHaveLength(1);
        expect(readPostList({ limit: null, posts: [post(2), post(1)] }).posts).toHaveLength(2);
        expect(readPostList({ background: 'neon' })).toMatchObject({ background: 'white', posts: [], emptyText: '' });
    });
});

describe('collectListedPosts', () => {
    it('is undefined on a page without a post list', () => {
        expect(collectListedPosts([{ id: 's', type: 'richText', values: {} }])).toBeUndefined();
    });

    it('collects the posts of every post list once', () => {
        const sections = [
            { id: 'a', type: 'postList', values: { posts: [post(2), post(1)] } },
            { id: 'b', type: 'postList', values: { posts: [post(1)] } },
        ];
        expect(collectListedPosts(sections)?.map((item) => item.id)).toEqual(['p2', 'p1']);
        expect(collectListedPosts([{ id: 'c', type: 'postList', values: {} }])).toEqual([]);
    });
});
