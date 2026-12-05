import type { PageSummary } from '@/features/pages/types';
import { byPostDate, isPost, pageTitle } from '@/features/pages/utils';

export type PostRowData = {
    post: PageSummary;
    title: string;
    blogTitle: string | undefined;
};

/** The posts to list, newest first, optionally only one blog page's, with their titles resolved. */
export const postRows = (pages: readonly PageSummary[], defaultLanguage: string, blogId?: string): PostRowData[] => {
    const titleOf = (page: PageSummary) => pageTitle(page, defaultLanguage);
    const byId = new Map(pages.map((page) => [page.id, page]));
    const posts = pages.filter((page) => isPost(page) && (blogId === undefined || page.parentId === blogId));
    return byPostDate(posts, titleOf).map((post) => {
        const blog = post.parentId ? byId.get(post.parentId) : undefined;
        return { post, title: titleOf(post), blogTitle: blog && titleOf(blog) };
    });
};

/** The blog pages to filter on: every page that has posts, plus the one filtered on. */
export const blogFilterOptions = (
    pages: readonly PageSummary[],
    defaultLanguage: string,
    selected?: string,
): { id: string; title: string }[] => {
    const ids = new Set(pages.filter(isPost).flatMap((post) => (post.parentId ? [post.parentId] : [])));
    if (selected) {
        ids.add(selected);
    }

    return pages
        .filter((page) => ids.has(page.id))
        .map((page) => ({ id: page.id, title: pageTitle(page, defaultLanguage) }));
};
