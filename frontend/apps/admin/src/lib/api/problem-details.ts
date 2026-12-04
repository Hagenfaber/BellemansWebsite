import { ApiError, HTTP_STATUS, type ProblemIssue } from './api-error';

/** One message per request field; `''` holds a failure that belongs to no single field. */
export type FieldErrors = Record<string, string>;

/** The app's own wording of a validation key, and the request field it belongs to. */
export type ValidationMessages = Record<string, { field: string; message: string }>;

export const FORM_ERROR_FIELD = '';

const VALIDATION_STATUSES: ReadonlySet<number> = new Set([HTTP_STATUS.badRequest, HTTP_STATUS.conflict]);

/** A 400 or 409 the user can act on by changing what they entered. */
export const isValidationError = (error: unknown): error is ApiError =>
    error instanceof ApiError && VALIDATION_STATUSES.has(error.status);

const addTranslatedKeys = (result: FieldErrors, keys: readonly string[], messages: ValidationMessages) => {
    for (const key of keys) {
        const known = messages[key];
        if (known && !result[known.field]) {
            result[known.field] = known.message;
        }
    }
};

/** The request field an issue belongs to: the first segment of its path (`sections[2]…` → `sections`). */
const issueField = (path: string): string => path.split(/[.[]/)[0] ?? FORM_ERROR_FIELD;

/** An issue's code is a validation key too; an unknown one keeps the server's message on its path's field. */
const addIssues = (result: FieldErrors, issues: readonly ProblemIssue[], messages: ValidationMessages) => {
    for (const issue of issues) {
        const known = messages[issue.code];
        const field = known?.field ?? issueField(issue.path);
        if (!result[field]) {
            result[field] = known?.message ?? issue.message;
        }
    }
};

const addServerMessages = (result: FieldErrors, errors: Record<string, string[]>) => {
    for (const [field, fieldMessages] of Object.entries(errors)) {
        const first = fieldMessages[0];
        if (first && !result[field]) {
            result[field] = first;
        }
    }
};

/**
 * Turns a validation problem into one message per field. A validation key or issue code the app knows
 * gets the app's (Dutch) wording; anything else falls back to the server's own message, and a problem
 * with no field at all lands on {@link FORM_ERROR_FIELD} with its detail.
 */
export const toFieldErrors = (error: ApiError, messages: ValidationMessages): FieldErrors => {
    const result: FieldErrors = {};
    addTranslatedKeys(result, error.problem?.validationKeys ?? [], messages);
    addIssues(result, error.problem?.issues ?? [], messages);
    addServerMessages(result, error.problem?.errors ?? {});
    if (Object.keys(result).length === 0) {
        result[FORM_ERROR_FIELD] = error.message;
    }

    return result;
};
