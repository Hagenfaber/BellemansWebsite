import type { components } from '@generated/schema';
import type { Issue } from '@/features/editor/types';
import { localizeIssues, toGlobalsDocument } from '@/features/editor/utils';
import type { GlobalsDetail } from '../types';

export const toGlobalsDetail = (response: components['schemas']['GlobalsDetailResponse']): GlobalsDetail => ({
    ...response,
    draft: toGlobalsDocument(response.draft),
    published: response.published ? toGlobalsDocument(response.published) : null,
    issues: localizeIssues((response.issues ?? []) as Issue[]),
});
