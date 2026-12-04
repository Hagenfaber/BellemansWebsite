import { describe, expect, it } from 'vitest';
import { formatDateTime } from '@/lib/format';
import type { ContactDeliveryAttempt, ContactRequestDetail } from '../types';
import { deliveryTimingText, nextAttemptText, statusExplanation } from './delivery-timing';

const NOW = Date.parse('2026-12-04T12:00:00Z');
const IN_FIVE_MINUTES = '2026-12-04T12:05:00Z';
const IN_TWO_DAYS = '2026-12-06T12:00:00Z';
const CLOCK_TIME = /^Volgende poging om \d{1,2}:\d{2}$/;

const attempt = (errorKind: ContactDeliveryAttempt['errorKind'], at: string): ContactDeliveryAttempt => ({
    at,
    success: false,
    statusCode: errorKind === 'permanent' ? 400 : 503,
    responseText: null,
    durationMs: 120,
    errorKind,
});

type ExplainedRequest = Parameters<typeof statusExplanation>[0];

const request = (overrides: Partial<ContactRequestDetail> = {}): ExplainedRequest => ({
    status: 'pending',
    attempts: 0,
    sentAt: null,
    nextAttemptAt: IN_FIVE_MINUTES,
    deliveryAttempts: [],
    ...overrides,
});

describe('nextAttemptText', () => {
    it('gives the time of a later attempt today', () => {
        expect(nextAttemptText(IN_FIVE_MINUTES, NOW)).toMatch(CLOCK_TIME);
    });

    it('gives the date and time of an attempt on another day', () => {
        expect(nextAttemptText(IN_TWO_DAYS, NOW)).toBe(`Volgende poging op ${formatDateTime(IN_TWO_DAYS)}`);
    });

    it('says the message goes out soon once it is due, or when no time is known', () => {
        expect(nextAttemptText('2026-12-04T11:59:00Z', NOW)).toBe('Wordt zo meteen verstuurd');
        expect(nextAttemptText('2026-12-04T12:00:00Z', NOW)).toBe('Wordt zo meteen verstuurd');
        expect(nextAttemptText(null, NOW)).toBe('Wordt zo meteen verstuurd');
    });
});

describe('deliveryTimingText', () => {
    it('gives the sent time of a sent message', () => {
        const sentAt = '2026-12-04T11:00:00Z';
        expect(deliveryTimingText({ status: 'sent', sentAt, nextAttemptAt: null }, NOW)).toBe(
            `Verzonden op ${formatDateTime(sentAt)}`,
        );
        expect(deliveryTimingText({ status: 'sent', sentAt: null, nextAttemptAt: null }, NOW)).toBe('—');
    });

    it('gives the next attempt of a queued message', () => {
        expect(deliveryTimingText({ status: 'pending', sentAt: null, nextAttemptAt: IN_FIVE_MINUTES }, NOW)).toMatch(
            CLOCK_TIME,
        );
    });

    it('says a failed message is not tried again', () => {
        expect(deliveryTimingText({ status: 'failed', sentAt: null, nextAttemptAt: null }, NOW)).toBe(
            'Geen nieuwe poging',
        );
    });
});

describe('statusExplanation', () => {
    it('says when a sent message was mailed', () => {
        const sentAt = '2026-12-04T11:00:00Z';
        expect(statusExplanation(request({ status: 'sent', sentAt }), NOW)).toBe(
            `Het bericht is op ${formatDateTime(sentAt)} per e-mail doorgestuurd.`,
        );
    });

    it('says a new message waits, and when it goes out', () => {
        expect(statusExplanation(request({ nextAttemptAt: null }), NOW)).toBe(
            'Het bericht wacht op verzending. Wordt zo meteen verstuurd.',
        );
    });

    it('says a message that failed temporarily is retried, and when', () => {
        const text = statusExplanation(
            request({ attempts: 2, deliveryAttempts: [attempt('transient', '2026-12-04T11:59:00Z')] }),
            NOW,
        );

        expect(text).toMatch(
            /^Versturen is 2 keer mislukt door een tijdelijke fout\. .+ Volgende poging om \d{1,2}:\d{2}\.$/,
        );
    });

    it('says a permanent failure needs a configuration change before a retry helps', () => {
        const text = statusExplanation(
            request({
                status: 'failed',
                attempts: 2,
                nextAttemptAt: null,
                deliveryAttempts: [
                    attempt('permanent', '2026-12-04T11:59:00Z'),
                    attempt('transient', '2026-12-04T11:00:00Z'),
                ],
            }),
            NOW,
        );

        expect(text).toContain('Een instelling moet aangepast worden (bv. de EmailJS-sleutel)');
        expect(text).toContain('opnieuw versturen helpt pas daarna');
    });

    it('says the retries ran out when the last failure was temporary', () => {
        const text = statusExplanation(
            request({
                status: 'failed',
                attempts: 6,
                nextAttemptAt: null,
                deliveryAttempts: [
                    attempt('permanent', '2026-12-04T05:00:00Z'),
                    attempt('transient', '2026-12-04T11:00:00Z'),
                ],
            }),
            NOW,
        );

        expect(text).toMatch(
            /^Versturen is 6 keer mislukt door een tijdelijke fout, en het systeem heeft het opgegeven\./,
        );
    });
});
