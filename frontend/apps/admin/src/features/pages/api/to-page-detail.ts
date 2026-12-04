import type { components } from '@generated/schema';
import type { Issue } from '@/features/editor/types';
import { localizeIssues, toPageDocument } from '@/features/editor/utils';
import type { PageDetail } from '../types';

/** Parses the documents of a page response; the rest passes through. */
export const toPageDetail = (response: components['schemas']['PageDetailResponse']): PageDetail => ({
    ...response,
    draft: toPageDocument(response.draft),
    published: response.published ? toPageDocument(response.published) : null,
    issues: localizeIssues((response.issues ?? []) as Issue[]),
});
