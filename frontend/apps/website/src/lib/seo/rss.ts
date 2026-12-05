import type { LanguageResponse } from '@/lib/api/types';
import { parsePostDate } from '@/lib/blog/posts';
import { feedPath, languageHomePath, toAbsoluteUrl } from '@/lib/site/paths';
import { escapeXml } from './xml';

/** One live post of the feed's language. */
export type RssPost = { title: string; path: string; date?: string | null; excerpt: string };

/** The feed of one language: the site's title and description and its live posts, newest first. */
export type RssFeed = { title: string; description: string; posts: readonly RssPost[] };

type RssOptions = {
    siteUrl: string;
    language: string;
    defaultLanguage: string;
    feed: RssFeed;
};

/**
 * The language a feed URL is for: no prefix → the default language, a prefix → that published non-default
 * language. Undefined for anything else (an unknown or default-language prefix is a 404, not a second URL).
 */
export const feedLanguage = (
    languages: readonly LanguageResponse[],
    prefix: string | undefined,
): LanguageResponse | undefined => {
    if (prefix === undefined) {
        return languages.find((language) => language.isDefault);
    }

    return languages.find((language) => !language.isDefault && language.code === prefix);
};

/** RFC 822 as RSS 2.0 requires (`Wed, 15 Jan 2025 00:00:00 GMT`); undefined for a value that is not a date. */
export const toRfc822Date = (date: string): string | undefined => parsePostDate(date)?.toUTCString();

const element = (name: string, value: string, indent: string) => `${indent}<${name}>${escapeXml(value)}</${name}>`;

const buildItem = (siteUrl: string, post: RssPost): string => {
    const url = toAbsoluteUrl(siteUrl, post.path);
    const published = post.date ? toRfc822Date(post.date) : undefined;
    return [
        '    <item>',
        element('title', post.title, '      '),
        element('link', url, '      '),
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        ...(published ? [element('pubDate', published, '      ')] : []),
        ...(post.excerpt ? [element('description', post.excerpt, '      ')] : []),
        '    </item>',
    ].join('\n');
};

/** The latest post date, so readers know when the feed last changed; nothing for an empty feed. */
const lastBuildDate = (posts: readonly RssPost[]): string[] => {
    const latest = posts
        .map((post) => post.date ?? '')
        .filter((date) => parsePostDate(date))
        .sort()
        .at(-1);
    const formatted = latest && toRfc822Date(latest);
    return formatted ? [element('lastBuildDate', formatted, '    ')] : [];
};

/** An RSS 2.0 feed of the language's live posts, with an `atom:link rel="self"` as validators expect. */
export const buildRssXml = ({ siteUrl, language, defaultLanguage, feed }: RssOptions): string =>
    [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
        '  <channel>',
        element('title', feed.title, '    '),
        element('link', toAbsoluteUrl(siteUrl, languageHomePath(language, defaultLanguage)), '    '),
        element('description', feed.description, '    '),
        element('language', language, '    '),
        `    <atom:link href="${escapeXml(toAbsoluteUrl(siteUrl, feedPath(language, defaultLanguage)))}" rel="self" type="application/rss+xml"/>`,
        ...lastBuildDate(feed.posts),
        ...feed.posts.map((post) => buildItem(siteUrl, post)),
        '  </channel>',
        '</rss>',
        '',
    ].join('\n');
