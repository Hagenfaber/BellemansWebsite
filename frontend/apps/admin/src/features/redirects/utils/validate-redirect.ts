import { normalizeRedirectPath, redirectPathError } from './redirect-path';
import { isRedirectStatusCode } from './redirect-rules';
import { REDIRECT_RULE_MESSAGES } from './redirects-text';

/** What the add/edit form holds: the paths as typed, and the chosen status code. */
export type RedirectFormValues = {
    fromPath: string;
    toPath: string;
    statusCode: number;
};

/** One Dutch message per field that breaks a rule; empty when the redirect is valid. */
export type RedirectFieldErrors = Partial<Record<keyof RedirectFormValues, string>>;

const pointsToItself = ({ fromPath, toPath }: RedirectFormValues): boolean =>
    normalizeRedirectPath(fromPath) === normalizeRedirectPath(toPath);

/**
 * The Admin API's rules for a redirect, checked before sending: both paths valid, different once
 * normalised (so `/over/` to `/Over` counts as the same path), and a 301 or 302.
 */
export const validateRedirect = (values: RedirectFormValues): RedirectFieldErrors => {
    const errors: RedirectFieldErrors = {
        fromPath: redirectPathError(values.fromPath),
        toPath: redirectPathError(values.toPath),
        statusCode: isRedirectStatusCode(values.statusCode) ? undefined : REDIRECT_RULE_MESSAGES.statusInvalid,
    };
    if (!errors.fromPath && !errors.toPath && pointsToItself(values)) {
        errors.toPath = REDIRECT_RULE_MESSAGES.samePaths;
    }

    return Object.fromEntries(Object.entries(errors).filter(([, message]) => message !== undefined));
};
