/** The session endpoints of Brickhouse.Admin.Bff. Same origin: Vite proxies them in development. */
export const BFF_ENDPOINTS = {
    login: '/bff/login',
    logout: '/bff/logout',
    session: '/bff/session',
    config: '/bff/config',
} as const;

/** The login round trip, ending back at `returnUrl` (a local path; the BFF refuses anything else). */
export const buildLoginHref = (returnUrl: string): string =>
    `${BFF_ENDPOINTS.login}?returnUrl=${encodeURIComponent(returnUrl)}`;
