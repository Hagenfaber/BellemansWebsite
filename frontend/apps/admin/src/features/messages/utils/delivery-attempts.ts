import type { ContactDeliveryAttempt, DeliveryErrorKind, DeliveryKind } from '../types';
import { MESSAGES_TEXT } from './messages-text';

const TEXT = MESSAGES_TEXT.attempts;

/** One attempt as the attempts table shows it. */
export type AttemptDescription = {
    kind: string;
    statusCode: string;
    outcome: string;
    errorKind: string;
    duration: string;
};

/** The HTTP status, or "Geen antwoord" after a timeout or network error, when there was none. */
export const statusCodeText = (statusCode: number | null): string =>
    statusCode === null ? TEXT.noResponse : String(statusCode);

/** "Tijdelijk" (retried automatically), "Blijvend" (needs a configuration change) or "—" on success. */
export const errorKindLabel = (errorKind: DeliveryErrorKind): string => TEXT.errorKinds[errorKind];

/** "Melding" (to the practice) or "Automatisch antwoord" (to the visitor). */
export const deliveryKindLabel = (kind: DeliveryKind): string => TEXT.kinds[kind];

export const describeAttempt = (attempt: ContactDeliveryAttempt): AttemptDescription => ({
    kind: deliveryKindLabel(attempt.kind),
    statusCode: statusCodeText(attempt.statusCode),
    outcome: attempt.success ? TEXT.success : TEXT.failure,
    errorKind: errorKindLabel(attempt.errorKind),
    duration: TEXT.milliseconds(attempt.durationMs),
});

/** The attempts, the most recent first, whatever order the API sent them in. */
export const attemptsNewestFirst = (attempts: readonly ContactDeliveryAttempt[]): ContactDeliveryAttempt[] =>
    [...attempts].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));

export const latestAttempt = (attempts: readonly ContactDeliveryAttempt[]): ContactDeliveryAttempt | undefined =>
    attemptsNewestFirst(attempts)[0];

/** The attempts that mailed one kind of e-mail. */
export const attemptsOfKind = (
    attempts: readonly ContactDeliveryAttempt[],
    kind: DeliveryKind,
): ContactDeliveryAttempt[] => attempts.filter((attempt) => attempt.kind === kind);
