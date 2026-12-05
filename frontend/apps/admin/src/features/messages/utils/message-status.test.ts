import { describe, expect, it } from 'vitest';
import {
    canRetry,
    deliveryStatuses,
    emptyListText,
    MESSAGE_FILTERS,
    pendingRefetchInterval,
    statusBadgeVariant,
    statusLabel,
} from './message-status';

describe('statusLabel', () => {
    it('names each status in Dutch', () => {
        expect(statusLabel('sent')).toBe('Verzonden');
        expect(statusLabel('pending')).toBe('In wachtrij');
        expect(statusLabel('failed')).toBe('Mislukt');
    });
});

describe('statusBadgeVariant', () => {
    it('is accent when sent, muted when queued and destructive when failed', () => {
        expect(statusBadgeVariant('sent')).toBe('accent');
        expect(statusBadgeVariant('pending')).toBe('muted');
        expect(statusBadgeVariant('failed')).toBe('destructive');
    });
});

describe('MESSAGE_FILTERS', () => {
    it('offers Alle, Mislukt, In wachtrij and Verzonden, in that order', () => {
        expect(MESSAGE_FILTERS.map((filter) => [filter.label, filter.status])).toEqual([
            ['Alle', undefined],
            ['Mislukt', 'failed'],
            ['In wachtrij', 'pending'],
            ['Verzonden', 'sent'],
        ]);
    });
});

describe('emptyListText', () => {
    it('words the empty list for the active filter', () => {
        expect(emptyListText(undefined)).toBe('Er zijn nog geen berichten.');
        expect(emptyListText('failed')).toBe('Er zijn geen mislukte berichten.');
        expect(emptyListText('pending')).toBe('Er staan geen berichten in de wachtrij.');
        expect(emptyListText('sent')).toBe('Er zijn nog geen verzonden berichten.');
    });
});

describe('pendingRefetchInterval', () => {
    it('refreshes only while something waits for delivery', () => {
        expect(pendingRefetchInterval(['sent', 'pending'], 10_000)).toBe(10_000);
        expect(pendingRefetchInterval(['sent', 'failed'], 10_000)).toBe(false);
        expect(pendingRefetchInterval([], 10_000)).toBe(false);
    });
});

describe('deliveryStatuses', () => {
    it('lists the notification status, and the auto-reply status when there is one', () => {
        expect(deliveryStatuses({ status: 'sent', autoReplyStatus: 'pending' })).toEqual(['sent', 'pending']);
        expect(deliveryStatuses({ status: 'failed', autoReplyStatus: null })).toEqual(['failed']);
        expect(deliveryStatuses({ status: 'sent' })).toEqual(['sent']);
    });

    it('keeps a list refreshing while only an automatic reply waits', () => {
        expect(pendingRefetchInterval(deliveryStatuses({ status: 'sent', autoReplyStatus: 'pending' }), 1000)).toBe(
            1000,
        );
    });
});

describe('canRetry', () => {
    const autoReply = (status: 'pending' | 'sent' | 'failed') => ({
        status,
        attempts: 1,
        lastError: null,
        sentAt: null,
        nextAttemptAt: null,
    });

    it('is true when the notification or the automatic reply failed', () => {
        expect(canRetry({ status: 'failed', autoReply: null })).toBe(true);
        expect(canRetry({ status: 'sent', autoReply: autoReply('failed') })).toBe(true);
    });

    it('is false while nothing failed', () => {
        expect(canRetry({ status: 'sent', autoReply: autoReply('sent') })).toBe(false);
        expect(canRetry({ status: 'pending', autoReply: null })).toBe(false);
    });
});
