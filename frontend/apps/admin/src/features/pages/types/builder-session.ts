import type { ContentModel } from '@/features/content-model/types';
import type { Issue, PageDocument } from '@/features/editor/types';
import type { PageLabelLookup } from '@/features/editor/utils';
import type { PagePathLookup } from '../utils/seo-paper';
import type { PageDetail } from './page-types';

/** What the builder's actions share: the page as the server last answered, the editor's state and its hooks. */
export type BuilderSession = {
    /** The server's last word on the page: status, published document, schedule. */
    server: PageDetail;
    document: PageDocument;
    model: ContentModel;
    issues: readonly Issue[];
    languageCodes: readonly string[];
    pageLabel: PageLabelLookup;
    /** Another page's path on the website in a language, for the links in the SEO analysis. */
    pagePathOf: PagePathLookup;
    /** A blog article (kind `post`) rather than an ordinary page. */
    isPost: boolean;
    /** Set when the page is a post: the blog page it sits under. */
    blogId: string | undefined;
    /** This page's own path for a slug in a language: a post's goes through its blog page. */
    ownPath: (slug: string, language: string) => string;
    /** Saves pending edits now; false when they could not be saved. */
    flush: () => Promise<boolean>;
    /** Takes a page answer from the server as the new starting point. */
    load: (detail: PageDetail) => void;
};
