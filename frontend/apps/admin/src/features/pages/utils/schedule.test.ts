import { describe, expect, it } from 'vitest';
import { fromLocalInputValue, isInFuture, suggestedScheduleValue, toLocalInputValue } from './schedule';

describe('schedule values', () => {
    it('round-trips between an ISO instant and a datetime-local value', () => {
        const iso = new Date(2026, 11, 5, 9, 30).toISOString();

        expect(toLocalInputValue(iso)).toBe('2026-12-05T09:30');
        expect(fromLocalInputValue('2026-12-05T09:30')).toBe(iso);
    });

    it('rejects something that is not a date', () => {
        expect(fromLocalInputValue('')).toBeUndefined();
        expect(fromLocalInputValue('morgen')).toBeUndefined();
    });

    it('suggests tomorrow at nine and only accepts the future', () => {
        const now = new Date(2026, 11, 4, 20, 15).getTime();

        expect(suggestedScheduleValue(now)).toBe('2026-12-05T09:00');
        expect(isInFuture(new Date(now + 60_000).toISOString(), now)).toBe(true);
        expect(isInFuture(new Date(now - 60_000).toISOString(), now)).toBe(false);
        expect(isInFuture(undefined, now)).toBe(false);
    });
});
