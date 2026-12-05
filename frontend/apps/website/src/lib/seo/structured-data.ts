import type { ResolvedPage, SiteResponse } from '@/lib/api/types';
import { type ListedPost, postMetaOf } from '@/lib/blog/posts';
import { readText, toImage } from '@/lib/content/resolved-values';
import type { SiteGlobals } from '@/lib/site/globals';
import { toAbsoluteUrl } from '@/lib/site/paths';
import { buildBlog, buildBlogPosting } from './blog-structured-data';
import { buildFaqQuestions, type FaqEntry } from './faq-structured-data';
import { SCHEMA_CONTEXT, type StructuredDataGraph, type StructuredDataNode } from './json-ld';
import { buildOrganizationNodes } from './organization-structured-data';
import { buildBreadcrumb, buildWebPage, buildWebSite } from './page-structured-data';
import { structuredDataIds } from './structured-data-ids';

export type StructuredDataOptions = {
    site: Pick<SiteResponse, 'defaultLanguage' | 'languages' | 'navigation'>;
    siteUrl: string;
    page: ResolvedPage;
    globals: SiteGlobals;
    faqEntries?: readonly FaqEntry[];
    /** The posts the page's post lists show; undefined when it has none. */
    listedPosts?: readonly ListedPost[];
};

/** A post's headline: the title its first titled section shows (the article's H1), else its SEO title. */
const headlineOf = (page: ResolvedPage): string => {
    const titled = page.sections.find((section) => readText(section.values, 'title').trim());
    return titled ? readText(titled.values, 'title').trim() : page.seo.title;
};

/**
 * The posts of a blog page: a page (not home, not a post) whose post list shows its own posts, which live
 * under its path. A post list elsewhere shows the whole site's posts and does not make its page a blog.
 */
const blogPostsOf = (page: ResolvedPage, listedPosts: readonly ListedPost[] | undefined) => {
    if (!listedPosts || page.isHome || page.kind === 'post') {
        return undefined;
    }

    const prefix = `${page.path}/`;
    return listedPosts.every((post) => post.path.startsWith(prefix)) ? listedPosts : undefined;
};

const present = <T>(nodes: ReadonlyArray<T | undefined>): T[] => nodes.filter((node): node is T => node !== undefined);

/**
 * The page's JSON-LD: one `@graph` holding the organisation, its locations and founder (from the globals), the
 * website, the page (an FAQPage when it answers questions, a CollectionPage on a blog page) and its breadcrumb
 * trail, plus the blog on blog pages and posts and the BlogPosting on posts, linked by `@id`.
 */
export const buildStructuredData = ({
    site,
    siteUrl,
    page,
    globals,
    faqEntries = [],
    listedPosts,
}: StructuredDataOptions): StructuredDataGraph => {
    const post = postMetaOf(page);
    const ids = structuredDataIds(siteUrl, toAbsoluteUrl(siteUrl, page.path));
    const context = {
        site,
        siteUrl,
        siteName: globals.siteName,
        page,
        image: toImage(page.seo.ogImage) ?? globals.ogImage,
        questions: buildFaqQuestions(faqEntries),
        hasOrganization: Boolean(globals.siteName),
        hasPerson: Boolean(globals.person),
        ids,
        post,
        headline: post ? headlineOf(page) : page.seo.title,
        blogPosts: blogPostsOf(page, listedPosts),
    };

    return {
        '@context': SCHEMA_CONTEXT,
        '@graph': [
            ...buildOrganizationNodes({ globals, siteUrl, ids }),
            buildWebSite(context),
            ...present<StructuredDataNode>([
                buildWebPage(context),
                buildBreadcrumb(context),
                buildBlog(context),
                buildBlogPosting(context),
            ]),
        ],
    };
};
