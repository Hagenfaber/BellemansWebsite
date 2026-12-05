import type { components } from '@generated/schema';
import type { Issue, PageDocument } from '@/features/editor/types';

export type PageSummary = components['schemas']['PageSummaryResponse'];

/** `page` for an ordinary page, `post` for a blog article under a blog page. */
export type PageKind = components['schemas']['PageKind'];

type PageDetailResponse = components['schemas']['PageDetailResponse'];

/** `GET /api/pages/{id}` with its documents parsed and its findings in Dutch. */
export type PageDetail = Omit<PageDetailResponse, 'draft' | 'published' | 'issues'> & {
    draft: PageDocument;
    published: PageDocument | null;
    issues: Issue[];
};

export type PageVersionSummary = components['schemas']['VersionSummaryResponse'];
