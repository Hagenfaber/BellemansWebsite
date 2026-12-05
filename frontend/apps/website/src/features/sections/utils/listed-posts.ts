import type { ResolvedSection } from '@/lib/api/types';
import type { ListedPost } from '@/lib/blog/posts';
import { readPostList } from './section-readers';

/**
 * Every post the page's `postList` sections show, for the page's Blog JSON-LD; undefined when the page has no
 * post list at all (so an empty blog still counts as a blog).
 */
export const collectListedPosts = (sections: readonly ResolvedSection[]): ListedPost[] | undefined => {
    const lists = sections.filter((section) => section.type === 'postList');
    if (lists.length === 0) {
        return undefined;
    }

    const posts = lists.flatMap((section) => readPostList(section.values).posts);
    return posts.filter((post, index) => posts.findIndex((other) => other.path === post.path) === index);
};
