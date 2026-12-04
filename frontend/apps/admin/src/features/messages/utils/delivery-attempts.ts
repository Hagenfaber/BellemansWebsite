import type { ContactDeliveryAttempt, DeliveryErrorKind } from '../types';
import { MESSAGES_TEXT } from './messages-text';

const TEXT = MESSAGES_TEXT.attempts;

/** One attempt as the attempts table shows it. */
export type AttemptDescription = {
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

export const describeAttempt = (attempt: ContactDeliveryAttempt): AttemptDescription => ({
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
