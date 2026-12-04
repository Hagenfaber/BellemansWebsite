import { describe, expect, it } from 'vitest';
import { byAttention, countByStatus } from './page-status-counts';

const pages = [
    { id: 'home', status: 'published' as const, sortOrder: 0 },
    { id: 'teams', status: 'changed' as const, sortOrder: 1 },
    { id: 'new', status: 'draft' as const, sortOrder: 2 },
    { id: 'contact', status: 'changed' as const, sortOrder: 3 },
];

describe('page status counts', () => {
    it('counts per status, attention first, without empty statuses', () => {
        expect(countByStatus(pages)).toEqual([
            { status: 'changed', count: 2 },
            { status: 'draft', count: 1 },
            { status: 'published', count: 1 },
        ]);
        expect(countByStatus(pages.filter((page) => page.status === 'published'))).toEqual([
            { status: 'published', count: 1 },
        ]);
    });

    it('orders changed, then drafts, then published, each in menu order', () => {
        expect(byAttention(pages).map((page) => page.id)).toEqual(['teams', 'contact', 'new', 'home']);
    });
});
