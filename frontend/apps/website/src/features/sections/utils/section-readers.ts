import { CONTACT_FORM_TEXT_FIELDS, type ContactFormTexts } from '@/features/contact/types';
import { readListedPosts } from '@/lib/blog/posts';
import {
    type ResolvedLink,
    type ResolvedVideo,
    readBoolean,
    readImage,
    readLink,
    readList,
    readNumber,
    readOption,
    readText,
    readVideo,
    type Values,
} from '@/lib/content/resolved-values';

/**
 * Typed values per section type of section-types.json. Every reader accepts any JSON: unknown options fall
 * back to the schema default and missing texts to "", so a half-filled draft renders instead of failing.
 */
export const SECTION_TYPES = [
    'videoHero',
    'imageHero',
    'cardGrid',
    'checkList',
    'richText',
    'imageText',
    'imageList',
    'imageCard',
    'callToAction',
    'faq',
    'quote',
    'contactDetails',
    'contactForm',
    'article',
    'postList',
] as const;

export type SectionType = (typeof SECTION_TYPES)[number];

export const isSectionType = (type: string): type is SectionType => SECTION_TYPES.some((known) => known === type);

const LIGHT_BACKGROUNDS = ['white', 'surface'] as const;
const CARD_BACKGROUNDS = ['white', 'surface', 'pattern'] as const;
const QUOTE_BACKGROUNDS = ['white', 'surface', 'primary'] as const;
const IMAGE_POSITIONS = ['left', 'right'] as const;
export const ARTICLE_BLOCK_STYLES = [
    'paragraph',
    'highlight',
    'card',
    'quote',
    'column',
    'conclusion',
    'image',
] as const;

export type Background = (typeof QUOTE_BACKGROUNDS)[number] | 'pattern';
export type ImagePosition = (typeof IMAGE_POSITIONS)[number];
export type ArticleBlockStyle = (typeof ARTICLE_BLOCK_STYLES)[number];

type WithId<T> = T & { id: string };

const readItems = <T>(values: Values, name: string, read: (item: Values) => T): Array<WithId<T>> =>
    readList(values, name).map((item) => ({ id: item.id, ...read(item.values) }));

const readTexts = <K extends string>(values: Values, names: readonly K[]): Record<K, string> =>
    Object.fromEntries(names.map((name) => [name, readText(values, name)])) as Record<K, string>;

const readItemText = (item: Values) => ({ text: readText(item, 'text') });

export const readVideoHero = (values: Values) => ({
    ...readTexts(values, ['title', 'subtitle', 'description']),
    callToAction: readLink(values, 'callToAction'),
    videos: readList(values, 'videos')
        .map((item) => readVideo(item.values, 'video'))
        .filter((video): video is ResolvedVideo => video !== undefined),
});

export const readImageHero = (values: Values) => ({
    ...readTexts(values, ['title', 'subtitle', 'body']),
    layout: readOption(values, 'layout', ['background', 'split'] as const, 'background'),
    image: readImage(values, 'image'),
    callToAction: readLink(values, 'callToAction'),
});

export const readCardGrid = (values: Values) => ({
    ...readTexts(values, ['title', 'subtitle', 'intro', 'introHighlight', 'conclusion']),
    background: readOption(values, 'background', CARD_BACKGROUNDS, 'white'),
    columns: readOption(values, 'columns', ['2', '3', '4'] as const, '3'),
    cardStyle: readOption(values, 'cardStyle', ['white', 'surface', 'glow'] as const, 'white'),
    alignment: readOption(values, 'alignment', ['iconCenter', 'center', 'start'] as const, 'iconCenter'),
    items: readItems(values, 'items', (item) => readTexts(item, ['icon', 'title', 'description', 'source'])),
});

export const readCheckList = (values: Values) => ({
    ...readTexts(values, ['title', 'intro', 'conclusion']),
    background: readOption(values, 'background', LIGHT_BACKGROUNDS, 'white'),
    items: readItems(values, 'items', readItemText),
});

export const readRichText = (values: Values) => ({
    ...readTexts(values, ['title', 'subtitle', 'body']),
    background: readOption(values, 'background', LIGHT_BACKGROUNDS, 'white'),
});

export const readImageText = (values: Values) => ({
    ...readTexts(values, ['title', 'subtitle', 'body']),
    background: readOption(values, 'background', LIGHT_BACKGROUNDS, 'white'),
    image: readImage(values, 'image'),
    imagePosition: readOption(values, 'imagePosition', IMAGE_POSITIONS, 'left'),
    callToAction: readLink(values, 'callToAction'),
});

export const readImageList = (values: Values) => ({
    ...readTexts(values, ['title', 'subtitle', 'conclusion', 'note']),
    variant: readOption(values, 'variant', ['icons', 'steps'] as const, 'icons'),
    image: readImage(values, 'image'),
    imagePosition: readOption(values, 'imagePosition', IMAGE_POSITIONS, 'left'),
    items: readItems(values, 'items', (item) => readTexts(item, ['icon', 'text'])),
});

export const readImageCard = (values: Values) => ({
    ...readTexts(values, ['title', 'quote', 'body']),
    image: readImage(values, 'image'),
    bulletImage: readImage(values, 'bulletImage'),
    items: readItems(values, 'items', readItemText),
});

export const readCallToAction = (values: Values) => ({
    ...readTexts(values, ['title', 'description']),
    topics: readItems(values, 'topics', readItemText),
    links: readList(values, 'links')
        .map((item) => ({ id: item.id, link: readLink(item.values, 'link') }))
        .filter((item): item is { id: string; link: ResolvedLink } => item.link !== undefined),
});

export const readFaq = (values: Values) => ({
    ...readTexts(values, ['title', 'intro']),
    background: readOption(values, 'background', LIGHT_BACKGROUNDS, 'white'),
    items: readItems(values, 'items', (item) => readTexts(item, ['question', 'answer'])),
});

export const readQuote = (values: Values) => ({
    ...readTexts(values, ['quote', 'author', 'role']),
    background: readOption(values, 'background', QUOTE_BACKGROUNDS, 'white'),
    image: readImage(values, 'image'),
});

export const readContactDetails = (values: Values) => ({
    ...readTexts(values, ['title', 'description', 'emailLabel', 'phoneLabel', 'locationsLabel', 'hoursLabel']),
    pageTitle: readBoolean(values, 'pageTitle'),
});

export const readContactForm = (values: Values): ContactFormTexts => readTexts(values, CONTACT_FORM_TEXT_FIELDS);

export const readArticle = (values: Values) => ({
    ...readTexts(values, ['title', 'subtitle']),
    blocks: readItems(values, 'blocks', (item) => ({
        ...readTexts(item, ['title', 'body', 'caption']),
        style: readOption(item, 'style', ARTICLE_BLOCK_STYLES, 'paragraph'),
        image: readImage(item, 'image'),
    })),
});

/** `limit` is applied by the API already; the website keeps to it too, so a stale response never shows more. */
export const readPostList = (values: Values) => {
    const limit = readNumber(values, 'limit');
    const posts = readListedPosts(values);
    return {
        ...readTexts(values, ['title', 'intro', 'readMoreLabel', 'emptyText']),
        background: readOption(values, 'background', CARD_BACKGROUNDS, 'white'),
        posts: limit !== undefined && limit > 0 ? posts.slice(0, limit) : posts,
    };
};

export type CardGridValues = ReturnType<typeof readCardGrid>;
export type ArticleBlock = ReturnType<typeof readArticle>['blocks'][number];
