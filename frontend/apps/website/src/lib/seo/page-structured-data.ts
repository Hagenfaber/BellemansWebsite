import type { BreadcrumbList, ListItem, Question, WebPage, WebSite } from 'schema-dts';
import type { NavigationItem, ResolvedImage, ResolvedPage, SiteResponse } from '@/lib/api/types';
import type { ListedPost, PostMeta } from '@/lib/blog/posts';
import { languageHomePath, toAbsoluteUrl } from '@/lib/site/paths';
import { compact, idReference, toImageObject } from './json-ld';
import type { StructuredDataIds } from './structured-data-ids';

export type PageContext = {
    site: Pick<SiteResponse, 'defaultLanguage' | 'languages' | 'navigation'>;
    siteUrl: string;
    siteName: string;
    page: ResolvedPage;
    /** The page's share image, if any: its primary image. */
    image: ResolvedImage | undefined;
    questions: readonly Question[];
    hasOrganization: boolean;
    hasPerson: boolean;
    ids: StructuredDataIds;
    /** Set when the page is a blog post. */
    post: PostMeta | undefined;
    /** The post's headline (posts only): its first section's title, else its SEO title. */
    headline: string;
    /** The posts the page lists when it is a blog page; undefined for every other page. */
    blogPosts: readonly ListedPost[] | undefined;
};

export const buildWebSite = ({ site, siteUrl, siteName, hasOrganization, ids }: PageContext): WebSite =>
    compact<WebSite>({
        '@type': 'WebSite',
        '@id': ids.website,
        url: `${siteUrl}/`,
        name: siteName,
        inLanguage: site.languages.map((language) => language.code),
        publisher: hasOrganization ? idReference(ids.organization) : undefined,
    });

const navigationLabel = (navigation: readonly NavigationItem[], path: string) =>
    navigation.find((item) => item.href === path)?.label;

const listItem = (position: number, name: string, url: string): ListItem => ({
    '@type': 'ListItem',
    position,
    name,
    item: url,
});

type Crumb = { name: string; path: string };

/** The crumbs between home and the page: a post sits under its blog page. */
const parentCrumbs = ({ site, post }: PageContext): Crumb[] => {
    if (!post?.blog.path) {
        return [];
    }

    return [{ name: navigationLabel(site.navigation, post.blog.path) || post.blog.title, path: post.blog.path }];
};

/**
 * Home → (blog →) page, named as the navigation names them (else the site name, the blog title and the post
 * headline or SEO title). Undefined on the home page, which has no trail.
 */
export const buildBreadcrumb = (context: PageContext): BreadcrumbList | undefined => {
    const { site, siteUrl, siteName, page, post, headline, ids } = context;
    if (page.isHome) {
        return undefined;
    }

    const homePath = languageHomePath(page.language, site.defaultLanguage);
    // The home page's menu label describes an offer ("Aanbod individuele atleten"), not the site: name the
    // first crumb after the site, as Google shows it.
    const homeName = siteName || navigationLabel(site.navigation, homePath) || homePath;
    const pageName = post ? headline : navigationLabel(site.navigation, page.path) || page.seo.title;
    const crumbs = [{ name: homeName, path: homePath }, ...parentCrumbs(context), { name: pageName, path: page.path }];

    return {
        '@type': 'BreadcrumbList',
        '@id': ids.breadcrumb,
        itemListElement: crumbs.map((crumb, index) =>
            listItem(index + 1, crumb.name, toAbsoluteUrl(siteUrl, crumb.path)),
        ),
    };
};

/**
 * The page itself: a CollectionPage on a blog page, an FAQPage (a kind of WebPage) with its questions as main
 * entity when it answers any, else a WebPage.
 */
export const buildWebPage = (context: PageContext): WebPage => {
    const { siteUrl, page, image, questions, hasOrganization, blogPosts, ids } = context;
    const url = toAbsoluteUrl(siteUrl, page.path);
    const node = compact({
        '@id': ids.webPage,
        url,
        name: page.seo.title,
        description: page.seo.description,
        inLanguage: page.language,
        isPartOf: idReference(ids.website),
        about: hasOrganization ? idReference(ids.organization) : undefined,
        breadcrumb: page.isHome ? undefined : idReference(ids.breadcrumb),
        primaryImageOfPage: image && toImageObject(image, ids.primaryImage),
        dateModified: page.dateModified ?? undefined,
    });
    if (blogPosts) {
        return { '@type': 'CollectionPage', ...node, mainEntity: idReference(ids.blog(url)) };
    }

    if (questions.length === 0) {
        return { '@type': 'WebPage', ...node };
    }

    return { '@type': 'FAQPage', ...node, mainEntity: [...questions] };
};
