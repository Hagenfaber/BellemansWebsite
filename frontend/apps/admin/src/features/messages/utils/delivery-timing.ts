import { formatDate, formatDateTime, formatTime } from '@/lib/format';
import type { ContactRequestDetail, ContactRequestListItem, ContactRequestStatus } from '../types';
import { latestAttempt } from './delivery-attempts';
import { MESSAGES_TEXT } from './messages-text';

const TIMING_TEXT = MESSAGES_TEXT.timing;
const EXPLANATION_TEXT = MESSAGES_TEXT.explanation;

const isSameLocalDay = (iso: string, now: number): boolean =>
    formatDate(iso) === formatDate(new Date(now).toISOString());

/**
 * When the dispatcher tries a queued message next: "Volgende poging om 15:02" today, with the date on
 * another day, and "Wordt zo meteen verstuurd" once it is due (the dispatcher runs every 10 seconds).
 */
export const nextAttemptText = (nextAttemptAt: string | null, now: number): string => {
    if (nextAttemptAt === null || Date.parse(nextAttemptAt) <= now) {
        return TIMING_TEXT.soon;
    }

    if (isSameLocalDay(nextAttemptAt, now)) {
        return TIMING_TEXT.nextAt(formatTime(nextAttemptAt));
    }

    return TIMING_TEXT.nextOn(formatDateTime(nextAttemptAt));
};

type TimedRequest = Pick<ContactRequestListItem, 'status' | 'sentAt' | 'nextAttemptAt'>;

const sentAtText = (sentAt: string | null): string =>
    sentAt === null ? TIMING_TEXT.unknown : TIMING_TEXT.sentAt(formatDateTime(sentAt));

const TIMING: Record<ContactRequestStatus, (request: TimedRequest, now: number) => string> = {
    sent: (request) => sentAtText(request.sentAt),
    pending: (request, now) => nextAttemptText(request.nextAttemptAt, now),
    failed: () => TIMING_TEXT.noMore,
};

/** The list's delivery column: when it was sent, when it is tried next, or that nothing more happens. */
export const deliveryTimingText = (request: TimedRequest, now: number): string => TIMING[request.status](request, now);

type ExplainedRequest = Pick<
    ContactRequestDetail,
    'status' | 'attempts' | 'sentAt' | 'nextAttemptAt' | 'deliveryAttempts'
>;

const sentExplanation = ({ sentAt }: ExplainedRequest): string =>
    sentAt === null ? EXPLANATION_TEXT.sentNoTime : EXPLANATION_TEXT.sent(formatDateTime(sentAt));

const pendingExplanation = (request: ExplainedRequest, now: number): string => {
    const reason = request.attempts > 0 ? EXPLANATION_TEXT.retrying(request.attempts) : EXPLANATION_TEXT.queued;
    return `${reason} ${nextAttemptText(request.nextAttemptAt, now)}.`;
};

/** A permanent error (a 4xx) needs a configuration change; a transient one ran out of retries. */
const failedExplanation = (request: ExplainedRequest): string => {
    if (latestAttempt(request.deliveryAttempts)?.errorKind === 'permanent') {
        return EXPLANATION_TEXT.failedPermanent;
    }

    return EXPLANATION_TEXT.failedTransient(request.attempts);
};

const EXPLANATIONS: Record<ContactRequestStatus, (request: ExplainedRequest, now: number) => string> = {
    sent: sentExplanation,
    pending: pendingExplanation,
    failed: failedExplanation,
};

/** What the status of an open message means for the admin, and what (if anything) to do about it. */
export const statusExplanation = (request: ExplainedRequest, now: number): string =>
    EXPLANATIONS[request.status](request, now);
