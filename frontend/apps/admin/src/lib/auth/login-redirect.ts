import { buildLoginHref } from './bff-endpoints';

const ATTEMPTS_KEY = 'admin.login-attempts';

/**
 * A login that comes straight back without a session (a cookie the browser refuses, a clock skew)
 * would bounce between the SPA and Keycloak forever. More than this many redirects within the window
 * is treated as that loop and stopped.
 */
export const MAX_LOGIN_ATTEMPTS = 3;
export const LOGIN_ATTEMPT_WINDOW_MS = 10_000;

type AttemptStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export type LoginRedirectDeps = {
    assign: (href: string) => void;
    storage: AttemptStorage;
    now: () => number;
};

const browserDeps = (): LoginRedirectDeps => ({
    assign: (href) => window.location.assign(href),
    storage: window.sessionStorage,
    now: () => Date.now(),
});

const readAttempts = (storage: AttemptStorage): number[] => {
    try {
        const parsed: unknown = JSON.parse(storage.getItem(ATTEMPTS_KEY) ?? '[]');
        return Array.isArray(parsed) ? parsed.filter((value): value is number => typeof value === 'number') : [];
    } catch {
        return [];
    }
};

const recentAttempts = (deps: LoginRedirectDeps): number[] =>
    readAttempts(deps.storage).filter((attempt) => deps.now() - attempt < LOGIN_ATTEMPT_WINDOW_MS);

/** The path, query and hash of the page the user is on: where the login should bring them back. */
export const currentReturnUrl = (): string =>
    `${window.location.pathname}${window.location.search}${window.location.hash}`;

/**
 * Sends the browser to the BFF login. Returns false, without navigating, when the recent attempts
 * look like a login loop; the caller then shows an error with a manual retry instead.
 */
export const redirectToLogin = (returnUrl: string, deps: LoginRedirectDeps = browserDeps()): boolean => {
    const attempts = recentAttempts(deps);
    if (attempts.length >= MAX_LOGIN_ATTEMPTS) {
        return false;
    }

    deps.storage.setItem(ATTEMPTS_KEY, JSON.stringify([...attempts, deps.now()]));
    deps.assign(buildLoginHref(returnUrl));
    return true;
};

/** Forgets the attempts: called once a session is confirmed, and by the manual retry. */
export const resetLoginAttempts = (storage: AttemptStorage = window.sessionStorage): void => {
    storage.removeItem(ATTEMPTS_KEY);
};
