import type { PostBlog, ResolvedImage, ResolvedPage } from '@/lib/api/types';
import { isRecord, readText, toImage, type Values } from '@/lib/content/resolved-values';

/** A post as a `postList` section lists it (CONTRACT-v5 `posts`). */
export type ListedPost = {
    id: string;
    title: string;
    path: string;
    /** `YYYY-MM-DD`. */
    date: string;
    excerpt: string;
    coverImage: ResolvedImage | undefined;
};

/** The post metadata of a page, narrowed; undefined for an ordinary page. */
export type PostMeta = {
    date: string;
    coverImage: ResolvedImage | undefined;
    blog: Pick<PostBlog, 'title' | 'path'>;
};

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** The metadata when the page is a post with a blog page; undefined for every other page. */
export const postMetaOf = (page: Pick<ResolvedPage, 'kind' | 'post'>): PostMeta | undefined => {
    const { post } = page;
    if (page.kind !== 'post' || !post || !isRecord(post.blog)) {
        return undefined;
    }

    return {
        date: post.date ?? '',
        coverImage: toImage(post.coverImage),
        blog: { title: readText(post.blog, 'title'), path: readText(post.blog, 'path') },
    };
};

const toListedPost = (value: unknown): ListedPost | undefined => {
    if (!isRecord(value) || typeof value.path !== 'string' || !value.path) {
        return undefined;
    }

    const values: Values = value;
    return {
        id: readText(values, 'id') || value.path,
        title: readText(values, 'title'),
        path: value.path,
        date: readText(values, 'date'),
        excerpt: readText(values, 'excerpt'),
        coverImage: toImage(values.coverImage),
    };
};

/** The posts the API resolved into a `postList` section's values, newest first as the API orders them. */
export const readListedPosts = (values: Values): ListedPost[] => {
    const posts = values.posts;
    if (!Array.isArray(posts)) {
        return [];
    }

    return posts.map(toListedPost).filter((post): post is ListedPost => post !== undefined);
};

/** A `YYYY-MM-DD` post date as a UTC midnight Date; undefined for anything else. */
export const parsePostDate = (date: string): Date | undefined => {
    const match = DATE_ONLY.exec(date);
    if (!match) {
        return undefined;
    }

    const parsed = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
    return Number.isNaN(parsed.getTime()) ? undefined : parsed;
};

/**
 * A post date as readers of the language write it (`15 januari 2025`, `15 January 2025`). Formatted in UTC, so
 * server and browser agree whatever their time zone; the raw value when it is not a date.
 */
export const formatPostDate = (date: string, language: string): string => {
    const parsed = parsePostDate(date);
    if (!parsed) {
        return date;
    }

    return new Intl.DateTimeFormat(language, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(parsed);
};
