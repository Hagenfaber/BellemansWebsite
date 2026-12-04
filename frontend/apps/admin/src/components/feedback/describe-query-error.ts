import { HTTP_STATUS, hasStatus, UnauthorizedError } from '@/lib/api/api-error';
import { APP_TEXT } from '@/lib/ui-text';

/** What a failed read tells the user: no access, a lost session, or the page's own message. */
export const describeQueryError = (error: unknown, fallback: string): string => {
    if (hasStatus(error, HTTP_STATUS.forbidden)) {
        return APP_TEXT.errors.forbiddenPage;
    }

    if (error instanceof UnauthorizedError) {
        return APP_TEXT.errors.sessionExpired;
    }

    return fallback;
};
