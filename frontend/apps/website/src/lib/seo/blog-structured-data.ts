import type { Blog, BlogPosting, IdReference } from 'schema-dts';
import type { ListedPost } from '@/lib/blog/posts';
import { toAbsoluteUrl } from '@/lib/site/paths';
import { compact, idReference, toImageObject } from './json-ld';
import type { PageContext } from './page-structured-data';

/** The person writes the posts when the site names one; otherwise the organisation does. */
const authorOf = ({ hasPerson, hasOrganization, ids }: PageContext): IdReference | undefined => {
    if (hasPerson) {
        return idReference(ids.person);
    }

    return hasOrganization ? idReference(ids.organization) : undefined;
};

/** A post page's article: dated, authored and part of its blog; its image is the cover, else the share image. */
export const buildBlogPosting = (context: PageContext): BlogPosting | undefined => {
    const { siteUrl, page, post, headline, image, hasOrganization, ids } = context;
    if (!post) {
        return undefined;
    }

    const cover = post.coverImage ?? image;
    return compact<BlogPosting>({
        '@type': 'BlogPosting',
        '@id': ids.blogPosting,
        headline,
        description: page.seo.description,
        url: toAbsoluteUrl(siteUrl, page.path),
        datePublished: post.date,
        dateModified: page.dateModified ?? undefined,
        author: authorOf(context),
        publisher: hasOrganization ? idReference(ids.organization) : undefined,
        image: cover && toImageObject(cover),
        mainEntityOfPage: idReference(ids.webPage),
        inLanguage: page.language,
        isPartOf: post.blog.path ? idReference(ids.blog(toAbsoluteUrl(siteUrl, post.blog.path))) : undefined,
    });
};

const listedPosting = (siteUrl: string, post: ListedPost, ids: PageContext['ids']): BlogPosting => {
    const url = toAbsoluteUrl(siteUrl, post.path);
    return compact<BlogPosting>({
        '@type': 'BlogPosting',
        '@id': ids.blogPostingOf(url),
        headline: post.title,
        url,
        datePublished: post.date,
        image: post.coverImage && toImageObject(post.coverImage),
    });
};

/**
 * The blog a page hosts (on its blog page, with the posts it lists) or belongs to (on a post, a bare node the
 * post's `isPartOf` points at). Undefined on every other page.
 */
export const buildBlog = (context: PageContext): Blog | undefined => {
    const { siteUrl, page, post, blogPosts, hasOrganization, ids } = context;
    if (blogPosts) {
        const url = toAbsoluteUrl(siteUrl, page.path);
        return compact<Blog>({
            '@type': 'Blog',
            '@id': ids.blog(url),
            name: page.seo.title,
            description: page.seo.description,
            url,
            inLanguage: page.language,
            isPartOf: idReference(ids.website),
            publisher: hasOrganization ? idReference(ids.organization) : undefined,
            blogPost: blogPosts.map((listed) => listedPosting(siteUrl, listed, ids)),
        });
    }

    if (!post?.blog.path) {
        return undefined;
    }

    const url = toAbsoluteUrl(siteUrl, post.blog.path);
    return compact<Blog>({ '@type': 'Blog', '@id': ids.blog(url), name: post.blog.title, url });
};
