import { isValidationError, toFieldErrors } from '@/lib/api/problem-details';
import type { ContactEmailTestResult } from '../types';
import { CONTACT_EMAIL_VALIDATION_MESSAGES, CONTACT_EMAILS_TEXT } from './contact-emails-text';

/** How the card reports a test mail: sent, or why not, with the provider's raw answer when there is one. */
export type TestResultSummary = {
    success: boolean;
    message: string;
    responseText: string | null;
};

export const summarizeTestResult = (result: ContactEmailTestResult): TestResultSummary => {
    const text = CONTACT_EMAILS_TEXT.test;
    if (result.success) {
        return { success: true, message: text.success, responseText: null };
    }

    const status = result.statusCode === null ? text.noResponse : `HTTP ${result.statusCode}`;
    return { success: false, message: text.failure(status), responseText: result.responseText || null };
};

/** A test mail the API refused before sending (a 400), in the admin's words; undefined for anything else. */
export const summarizeTestRefusal = (error: unknown): TestResultSummary | undefined => {
    if (!isValidationError(error)) {
        return undefined;
    }

    const messages = Object.values(toFieldErrors(error, CONTACT_EMAIL_VALIDATION_MESSAGES));
    return { success: false, message: messages.join(' '), responseText: null };
};
