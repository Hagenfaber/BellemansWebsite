import { describe, expect, it } from 'vitest';
import { lastPageSkip, pageRangeText, pageState } from './pagination';

describe('pageState', () => {
    it('describes the first of several pages', () => {
        expect(pageState({ skip: 0, take: 25, total: 87 })).toEqual({
            from: 1,
            to: 25,
            total: 87,
            hasPrevious: false,
            hasNext: true,
            previousSkip: 0,
            nextSkip: 25,
        });
    });

    it('describes a middle page', () => {
        expect(pageState({ skip: 25, take: 25, total: 87 })).toMatchObject({
            from: 26,
            to: 50,
            hasPrevious: true,
            hasNext: true,
            previousSkip: 0,
            nextSkip: 50,
        });
    });

    it('ends the last page at the total', () => {
        expect(pageState({ skip: 75, take: 25, total: 87 })).toMatchObject({
            from: 76,
            to: 87,
            hasPrevious: true,
            hasNext: false,
            previousSkip: 50,
        });
    });

    it('has no next page when the last page is exactly full', () => {
        expect(pageState({ skip: 25, take: 25, total: 50 }).hasNext).toBe(false);
    });

    it('is empty without items', () => {
        expect(pageState({ skip: 0, take: 25, total: 0 })).toMatchObject({
            from: 0,
            to: 0,
            hasPrevious: false,
            hasNext: false,
        });
    });
});

describe('lastPageSkip', () => {
    it('is where the last page starts', () => {
        expect(lastPageSkip(87, 25)).toBe(75);
        expect(lastPageSkip(75, 25)).toBe(50);
        expect(lastPageSkip(76, 25)).toBe(75);
        expect(lastPageSkip(1, 25)).toBe(0);
    });

    it('is the first page without items', () => {
        expect(lastPageSkip(0, 25)).toBe(0);
    });
});

describe('pageRangeText', () => {
    it('reads "from–to van total"', () => {
        expect(pageRangeText(pageState({ skip: 0, take: 25, total: 87 }))).toBe('1–25 van 87');
        expect(pageRangeText(pageState({ skip: 75, take: 25, total: 87 }))).toBe('76–87 van 87');
        expect(pageRangeText(pageState({ skip: 0, take: 25, total: 1 }))).toBe('1–1 van 1');
    });

    it('reads "0 van 0" without items', () => {
        expect(pageRangeText(pageState({ skip: 0, take: 25, total: 0 }))).toBe('0 van 0');
    });
});
