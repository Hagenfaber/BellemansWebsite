import { describe, expect, it } from 'vitest';
import type { ContactDeliveryAttempt } from '../types';
import {
    attemptsNewestFirst,
    describeAttempt,
    errorKindLabel,
    latestAttempt,
    statusCodeText,
} from './delivery-attempts';

const attempt = (overrides: Partial<ContactDeliveryAttempt> = {}): ContactDeliveryAttempt => ({
    at: '2026-12-04T14:00:00Z',
    success: false,
    statusCode: 503,
    responseText: 'Service Unavailable',
    durationMs: 812,
    errorKind: 'transient',
    ...overrides,
});

describe('statusCodeText', () => {
    it('is the HTTP status, or "Geen antwoord" after a timeout or network error', () => {
        expect(statusCodeText(200)).toBe('200');
        expect(statusCodeText(403)).toBe('403');
        expect(statusCodeText(null)).toBe('Geen antwoord');
    });
});

describe('errorKindLabel', () => {
    it('names the error kinds in Dutch', () => {
        expect(errorKindLabel('transient')).toBe('Tijdelijk');
        expect(errorKindLabel('permanent')).toBe('Blijvend');
        expect(errorKindLabel('none')).toBe('—');
    });
});

describe('describeAttempt', () => {
    it('describes a failed attempt', () => {
        expect(describeAttempt(attempt())).toEqual({
            statusCode: '503',
            outcome: 'Mislukt',
            errorKind: 'Tijdelijk',
            duration: '812 ms',
        });
    });

    it('describes a timeout without a status code', () => {
        expect(describeAttempt(attempt({ statusCode: null, durationMs: 15000 }))).toMatchObject({
            statusCode: 'Geen antwoord',
            duration: '15000 ms',
        });
    });

    it('describes a successful attempt', () => {
        expect(describeAttempt(attempt({ success: true, statusCode: 200, errorKind: 'none' }))).toEqual({
            statusCode: '200',
            outcome: 'Gelukt',
            errorKind: '—',
            duration: '812 ms',
        });
    });
});

describe('attemptsNewestFirst', () => {
    it('puts the most recent attempt first without changing the input', () => {
        const first = attempt({ at: '2026-12-04T14:00:00Z' });
        const second = attempt({ at: '2026-12-04T14:01:00Z' });
        const third = attempt({ at: '2026-12-04T14:06:00Z' });
        const attempts = [first, third, second];

        expect(attemptsNewestFirst(attempts)).toEqual([third, second, first]);
        expect(attempts).toEqual([first, third, second]);
    });
});

describe('latestAttempt', () => {
    it('is the most recent attempt, or undefined when there is none', () => {
        const permanent = attempt({ at: '2026-12-04T15:00:00Z', statusCode: 400, errorKind: 'permanent' });

        expect(latestAttempt([attempt(), permanent])).toBe(permanent);
        expect(latestAttempt([])).toBeUndefined();
    });
});
