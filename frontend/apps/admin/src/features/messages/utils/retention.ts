import { DEFAULT_RETENTION_DAYS } from './message-rules';
import { MESSAGES_TEXT } from './messages-text';

/** The API's retention period when it reports a usable one, otherwise the backend default of 90 days. */
export const resolveRetentionDays = (days?: number | null): number => {
    if (typeof days !== 'number' || !Number.isInteger(days) || days <= 0) {
        return DEFAULT_RETENTION_DAYS;
    }

    return days;
};

/** "Berichten worden na 90 dagen automatisch verwijderd." */
export const retentionNote = (days?: number | null): string => MESSAGES_TEXT.retention(resolveRetentionDays(days));
