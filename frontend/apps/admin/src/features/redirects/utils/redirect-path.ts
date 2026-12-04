import { REDIRECT_PATH_MAX_LENGTH } from './redirect-rules';
import { REDIRECT_RULE_MESSAGES } from './redirects-text';

const ROOT = '/';
const REPEATED_SLASHES = /\/{2,}/g;
const WHITESPACE = /\s/;
const QUERY_OR_FRAGMENT = /[?#]/;

/**
 * The canonical form the Admin API stores and matches on (Brickhouse.Domain `SitePaths.Normalize`):
 * trimmed, repeated slashes collapsed, no trailing slash except for the root, lowercase.
 */
export const normalizeRedirectPath = (path: string): string => {
    const collapsed = path.trim().replace(REPEATED_SLASHES, ROOT).toLowerCase();
    if (collapsed.length > 1 && collapsed.endsWith(ROOT)) {
        return collapsed.slice(0, -1);
    }

    return collapsed;
};

/** Why a path cannot be a redirect's from or to path, in Dutch; `undefined` when it can. */
export const redirectPathError = (path: string): string | undefined => {
    const trimmed = path.trim();
    if (trimmed === '') {
        return REDIRECT_RULE_MESSAGES.pathRequired;
    }

    if (!trimmed.startsWith(ROOT)) {
        return REDIRECT_RULE_MESSAGES.pathLeadingSlash;
    }

    if (WHITESPACE.test(trimmed)) {
        return REDIRECT_RULE_MESSAGES.pathWhitespace;
    }

    if (QUERY_OR_FRAGMENT.test(trimmed)) {
        return REDIRECT_RULE_MESSAGES.pathQueryOrFragment;
    }

    if (normalizeRedirectPath(trimmed).length > REDIRECT_PATH_MAX_LENGTH) {
        return REDIRECT_RULE_MESSAGES.pathTooLong;
    }

    return undefined;
};
