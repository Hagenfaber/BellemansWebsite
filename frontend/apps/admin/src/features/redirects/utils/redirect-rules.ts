/** The status codes a redirect can answer with: permanent (301) or temporary (302). */
export const REDIRECT_STATUS_CODES = [301, 302] as const;

export type RedirectStatusCode = (typeof REDIRECT_STATUS_CODES)[number];

/** A new redirect is permanent unless the user chooses otherwise; automatic ones always are. */
export const DEFAULT_REDIRECT_STATUS: RedirectStatusCode = 301;

/** The Admin API's limit on a normalised path (Brickhouse.Domain `SitePaths.MaxLength`). */
export const REDIRECT_PATH_MAX_LENGTH = 500;

export const isRedirectStatusCode = (value: number): value is RedirectStatusCode =>
    REDIRECT_STATUS_CODES.some((code) => code === value);
