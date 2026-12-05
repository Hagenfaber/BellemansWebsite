import type { ContactRequestDetail, ContactRequestStatus } from '../types';
import { MESSAGES_TEXT } from './messages-text';

/** The badge variants a status uses; a subset of the UI kit's Badge variants. */
export type StatusBadgeVariant = 'accent' | 'muted' | 'destructive';

export type MessageFilter = {
    /** Stable key for React and tests; `all` is no status filter. */
    id: ContactRequestStatus | 'all';
    label: string;
    status: ContactRequestStatus | undefined;
};

/** The filter buttons above the list, in display order. */
export const MESSAGE_FILTERS: readonly MessageFilter[] = [
    { id: 'all', label: MESSAGES_TEXT.filter.all, status: undefined },
    { id: 'failed', label: MESSAGES_TEXT.status.failed, status: 'failed' },
    { id: 'pending', label: MESSAGES_TEXT.status.pending, status: 'pending' },
    { id: 'sent', label: MESSAGES_TEXT.status.sent, status: 'sent' },
];

const STATUS_BADGE_VARIANTS: Record<ContactRequestStatus, StatusBadgeVariant> = {
    sent: 'accent',
    pending: 'muted',
    failed: 'destructive',
};

/** "Verzonden", "In wachtrij" or "Mislukt". */
export const statusLabel = (status: ContactRequestStatus): string => MESSAGES_TEXT.status[status];

/** Sent is the positive mint badge, a queued message a quiet one, a failed one stands out. */
export const statusBadgeVariant = (status: ContactRequestStatus): StatusBadgeVariant => STATUS_BADGE_VARIANTS[status];

/** What an empty list says, worded for the active filter. */
export const emptyListText = (status: ContactRequestStatus | undefined): string => MESSAGES_TEXT.empty[status ?? 'all'];

/**
 * How often a read showing these statuses should refresh itself: only while something waits for
 * delivery, because only then can the answer change without anyone in the admin doing something.
 */
export const pendingRefetchInterval = (
    statuses: readonly ContactRequestStatus[],
    intervalMs: number,
): number | false => (statuses.includes('pending') ? intervalMs : false);

/** The statuses of both e-mails of a message: the notification, and the auto-reply when it has one. */
export const deliveryStatuses = (
    request: Pick<ContactRequestDetail, 'status'> & { autoReplyStatus?: ContactRequestStatus | null },
): ContactRequestStatus[] => (request.autoReplyStatus ? [request.status, request.autoReplyStatus] : [request.status]);

/** "Opnieuw versturen" re-queues every failed e-mail of a message, so it applies when either failed. */
export const canRetry = (request: Pick<ContactRequestDetail, 'status' | 'autoReply'>): boolean =>
    deliveryStatuses({ status: request.status, autoReplyStatus: request.autoReply?.status }).includes('failed');
