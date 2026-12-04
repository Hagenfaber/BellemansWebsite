import type { ContentModel } from '@/features/content-model/types';
import type { Issue, PageDocument } from '@/features/editor/types';
import type { PageLabelLookup } from '@/features/editor/utils';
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
    /** Saves pending edits now; false when they could not be saved. */
    flush: () => Promise<boolean>;
    /** Takes a page answer from the server as the new starting point. */
    load: (detail: PageDetail) => void;
};
