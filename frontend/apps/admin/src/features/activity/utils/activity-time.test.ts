import { describe, expect, it } from 'vitest';
import { formatDate } from '@/lib/format';
import { activityTime } from './activity-time';

const NOW = Date.parse('2026-12-04T14:00:00Z');
const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;

const at = (offsetMs: number) => new Date(NOW + offsetMs).toISOString();

describe('activityTime', () => {
    it('is how long ago the entry happened', () => {
        expect(activityTime(at(-5 * MINUTE_MS), NOW)).toBe('5 minuten geleden');
    });

    it('reads an entry newer than the clock as now, never as in the future', () => {
        expect(activityTime(at(3 * MINUTE_MS), NOW)).toBe('nu');
    });

    it('falls back to the date after a week', () => {
        const old = at(-10 * DAY_MS);
        expect(activityTime(old, NOW)).toBe(formatDate(old));
    });
});
