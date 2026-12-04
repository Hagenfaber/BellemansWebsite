import type { components } from '@generated/schema';
import type { GlobalsDocument, Issue } from '@/features/editor/types';

type GlobalsDetailResponse = components['schemas']['GlobalsDetailResponse'];

/** `GET /api/globals` with its documents parsed and its findings in Dutch. */
export type GlobalsDetail = Omit<GlobalsDetailResponse, 'draft' | 'published' | 'issues'> & {
    draft: GlobalsDocument;
    published: GlobalsDocument | null;
    issues: Issue[];
};

export type GlobalsVersionSummary = components['schemas']['VersionSummaryResponse'];
