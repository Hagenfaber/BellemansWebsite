import type { PageStatus } from '@/features/pages/utils';

const ORDER: readonly PageStatus[] = ['changed', 'draft', 'published'];

/** How many pages are in each status, the ones needing attention first; statuses with none are left out. */
export const countByStatus = (pages: readonly { status: PageStatus }[]): { status: PageStatus; count: number }[] =>
    ORDER.map((status) => ({ status, count: pages.filter((page) => page.status === status).length })).filter(
        (entry) => entry.count > 0,
    );

/** Pages needing attention first (changed, then drafts), then the rest, each group in menu order. */
export const byAttention = <T extends { status: PageStatus; sortOrder: number }>(pages: readonly T[]): T[] =>
    [...pages].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || a.sortOrder - b.sortOrder);
