import { describe, expect, it } from 'vitest';
import { exportFileName } from './export-file-name';

describe('exportFileName', () => {
    it('is website-export-YYYY-MM-DD.json', () => {
        expect(exportFileName(new Date(2026, 11, 4, 15, 2))).toBe('website-export-2026-12-04.json');
    });

    it('pads month and day to two digits', () => {
        expect(exportFileName(new Date(2027, 0, 5))).toBe('website-export-2027-01-05.json');
    });

    it('uses the local date, not the UTC one, just after midnight', () => {
        expect(exportFileName(new Date(2026, 11, 5, 0, 30))).toBe('website-export-2026-12-05.json');
    });

    it('uses the local date just before midnight', () => {
        expect(exportFileName(new Date(2026, 11, 31, 23, 59))).toBe('website-export-2026-12-31.json');
    });
});
