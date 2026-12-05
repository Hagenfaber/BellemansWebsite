import { pagePath } from './page-paths';

/** What the blog helpers read of a page summary. */
type PageLike = {
    id: string;
    isHome: boolean;
    kind?: string | null;
    parentId?: string | null;
    localized: Record<string, { slug: string } | undefined>;
};

type PostLike = PageLike & { post?: { date: string | null } | null };

export const isPost = (page: { kind?: string | null }): boolean => page.kind === 'post';

/** The posts of one blog page. */
export const postsOf = <T extends PageLike>(pages: readonly T[], blogId: string): T[] =>
    pages.filter((page) => isPost(page) && page.parentId === blogId);

/** How many posts each blog page has, by blog page id. */
export const postCounts = (pages: readonly PageLike[]): Map<string, number> => {
    const counts = new Map<string, number>();
    for (const page of pages) {
        if (isPost(page) && page.parentId) {
            counts.set(page.parentId, (counts.get(page.parentId) ?? 0) + 1);
        }
    }

    return counts;
};

/** The pages that can hold posts: every ordinary page except home. */
export const blogPageCandidates = <T extends PageLike>(pages: readonly T[]): T[] =>
    pages.filter((page) => !isPost(page) && !page.isHome);

/**
 * The blog page a new post goes under when the editor does not choose: the one asked for, else the only
 * page that already has posts, else the only page that could.
 */
export const defaultBlogPage = (pages: readonly PageLike[], preferred?: string): string | undefined => {
    const candidates = blogPageCandidates(pages);
    if (preferred && candidates.some((page) => page.id === preferred)) {
        return preferred;
    }

    const withPosts = candidates.filter((page) => postCounts(pages).has(page.id));
    if (withPosts.length === 1) {
        return withPosts[0]?.id;
    }

    return candidates.length === 1 ? candidates[0]?.id : undefined;
};

/** A post's path: its blog page's path plus its own slug, e.g. `/en/blog/the-role`. */
export const postPath = (blogPath: string, slug: string): string => `${blogPath.replace(/\/+$/, '')}/${slug}`;

/**
 * A page's path on the website in a language (its default-language slug when it has none there);
 * a post's path goes through its blog page. Undefined when the page (or its blog page) is unknown.
 */
export const pathInLanguage = (
    pages: readonly PageLike[],
    pageId: string,
    language: string,
    defaultLanguage: string,
): string | undefined => {
    const page = pages.find((candidate) => candidate.id === pageId);
    const localized = page?.localized[language] ?? page?.localized[defaultLanguage];
    if (!page || !localized) {
        return undefined;
    }

    if (!isPost(page)) {
        return pagePath(localized.slug, language, defaultLanguage);
    }

    const blogPath = page.parentId ? pathInLanguage(pages, page.parentId, language, defaultLanguage) : undefined;
    return blogPath === undefined ? undefined : postPath(blogPath, localized.slug);
};

/**
 * The pages whose slugs a page's slug must differ from: a post shares its addresses with the other posts
 * of its blog page, an ordinary page with the other ordinary pages.
 */
export const slugNeighbours = <T extends PageLike>(
    pages: readonly T[],
    page: { id: string; kind?: string | null; parentId?: string | null },
): T[] =>
    pages.filter(
        (other) =>
            other.id !== page.id && (isPost(page) ? isPost(other) && other.parentId === page.parentId : !isPost(other)),
    );

/** Newest first; the same date sorts by title. */
export const byPostDate = <T extends PostLike>(posts: readonly T[], titleOf: (post: T) => string): T[] =>
    [...posts].sort(
        (a, b) => (b.post?.date ?? '').localeCompare(a.post?.date ?? '') || titleOf(a).localeCompare(titleOf(b)),
    );

/** Today in the browser's time zone, as `YYYY-MM-DD`. */
export const todayIso = (now: Date = new Date()): string => {
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

export const EXCERPT_MAX_LENGTH = 300;
