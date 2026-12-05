import { formatDate, formatDateTime, formatTime } from '@/lib/format';
import type {
    ContactDeliveryAttempt,
    ContactRequestDetail,
    ContactRequestListItem,
    ContactRequestStatus,
    DeliveryKind,
} from '../types';
import { attemptsOfKind, latestAttempt } from './delivery-attempts';
import { MESSAGES_TEXT } from './messages-text';

const TIMING_TEXT = MESSAGES_TEXT.timing;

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

/** One delivery's state: the notification's lives on the request itself, the auto-reply's in `autoReply`. */
type DeliveryState = Pick<ContactRequestDetail, 'status' | 'attempts' | 'sentAt' | 'nextAttemptAt'>;

type ExplanationText = typeof MESSAGES_TEXT.explanation;

const explanationText = (kind: DeliveryKind): ExplanationText =>
    kind === 'autoReply' ? MESSAGES_TEXT.autoReplyExplanation : MESSAGES_TEXT.explanation;

type Explain = (
    delivery: DeliveryState,
    attempts: readonly ContactDeliveryAttempt[],
    now: number,
    text: ExplanationText,
) => string;

const sentExplanation: Explain = ({ sentAt }, _attempts, _now, text) =>
    sentAt === null ? text.sentNoTime : text.sent(formatDateTime(sentAt));

const pendingExplanation: Explain = (delivery, _attempts, now, text) => {
    const reason = delivery.attempts > 0 ? text.retrying(delivery.attempts) : text.queued;
    return `${reason} ${nextAttemptText(delivery.nextAttemptAt, now)}.`;
};

/** A permanent error (a 4xx) needs a configuration change; a transient one ran out of retries. */
const failedExplanation: Explain = (delivery, attempts, _now, text) => {
    if (latestAttempt(attempts)?.errorKind === 'permanent') {
        return text.failedPermanent;
    }

    return text.failedTransient(delivery.attempts);
};

const EXPLANATIONS: Record<ContactRequestStatus, Explain> = {
    sent: sentExplanation,
    pending: pendingExplanation,
    failed: failedExplanation,
};

/** What the state of one of a message's e-mails means for the admin, judged by that e-mail's attempts only. */
export const deliveryExplanation = (
    kind: DeliveryKind,
    delivery: DeliveryState,
    attempts: readonly ContactDeliveryAttempt[],
    now: number,
): string => EXPLANATIONS[delivery.status](delivery, attemptsOfKind(attempts, kind), now, explanationText(kind));

/** What the status of an open message means for the admin, and what (if anything) to do about it. */
export const statusExplanation = (request: ExplainedRequest, now: number): string =>
    deliveryExplanation('notification', request, request.deliveryAttempts, now);

/** The same for the automatic reply, or why the visitor gets none. */
export const autoReplyExplanation = (
    request: Pick<ContactRequestDetail, 'autoReply' | 'deliveryAttempts'>,
    now: number,
): string =>
    request.autoReply
        ? deliveryExplanation('autoReply', request.autoReply, request.deliveryAttempts, now)
        : MESSAGES_TEXT.autoReply.noneExplanation;
