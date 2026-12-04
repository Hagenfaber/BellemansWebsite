import { ApiError } from '@/lib/api/api-error';
import { FORM_ERROR_FIELD, toFieldErrors } from '@/lib/api/problem-details';
import { APP_TEXT } from '@/lib/ui-text';
import { LANGUAGE_VALIDATION_MESSAGES } from './languages-text';

/** One Dutch sentence for a failed language change that has no form field to show it next to. */
export const describeLanguageError = (error: unknown): string => {
    if (!(error instanceof ApiError)) {
        return APP_TEXT.errors.saveFailed;
    }

    const errors = toFieldErrors(error, LANGUAGE_VALIDATION_MESSAGES);
    return errors[FORM_ERROR_FIELD] ?? Object.values(errors)[0] ?? APP_TEXT.errors.saveFailed;
};
