import { describe, expect, it } from 'vitest';
import { translationProgress } from './translation-progress';

describe('translationProgress', () => {
    it('is translatedCount out of totalCount', () => {
        expect(translationProgress({ translatedCount: 47, totalCount: 187 })).toEqual({
            translated: 47,
            total: 187,
            percent: 25,
            complete: false,
        });
    });

    it('rounds down, so one missing text never reads as 100%', () => {
        expect(translationProgress({ translatedCount: 186, totalCount: 187 })).toMatchObject({
            percent: 99,
            complete: false,
        });
    });

    it('is complete when every text is translated', () => {
        expect(translationProgress({ translatedCount: 187, totalCount: 187 })).toMatchObject({
            percent: 100,
            complete: true,
        });
    });

    it('is zero for a site without content, rather than dividing by zero', () => {
        expect(translationProgress({ translatedCount: 0, totalCount: 0 })).toEqual({
            translated: 0,
            total: 0,
            percent: 0,
            complete: false,
        });
    });

    it('clamps counts outside 0..total', () => {
        expect(translationProgress({ translatedCount: 200, totalCount: 187 }).translated).toBe(187);
        expect(translationProgress({ translatedCount: -1, totalCount: 187 }).translated).toBe(0);
    });
});
