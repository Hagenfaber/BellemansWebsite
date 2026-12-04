import { describe, expect, it } from 'vitest';
import { resolveRetentionDays, retentionNote } from './retention';

describe('resolveRetentionDays', () => {
    it('uses the period the API reports', () => {
        expect(resolveRetentionDays(30)).toBe(30);
    });

    it('falls back to 90 days when the API reports none or nonsense', () => {
        expect(resolveRetentionDays()).toBe(90);
        expect(resolveRetentionDays(null)).toBe(90);
        expect(resolveRetentionDays(0)).toBe(90);
        expect(resolveRetentionDays(-5)).toBe(90);
        expect(resolveRetentionDays(2.5)).toBe(90);
    });
});

describe('retentionNote', () => {
    it('says after how many days messages are deleted', () => {
        expect(retentionNote(30)).toBe('Berichten worden na 30 dagen automatisch verwijderd.');
        expect(retentionNote(undefined)).toBe('Berichten worden na 90 dagen automatisch verwijderd.');
    });

    it('uses the singular for one day', () => {
        expect(retentionNote(1)).toBe('Berichten worden na 1 dag automatisch verwijderd.');
    });
});
