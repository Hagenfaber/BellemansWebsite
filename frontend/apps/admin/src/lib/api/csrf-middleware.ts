import type { Middleware } from 'openapi-fetch';

/**
 * The BFF refuses an unsafe /api request (POST, PUT, PATCH, DELETE) without this header with a 403.
 * A cross-site form cannot set a custom header, so its presence proves the SPA sent the request.
 */
export const CSRF_HEADER = 'X-CSRF';
export const CSRF_HEADER_VALUE = '1';

/** Puts {@link CSRF_HEADER} on every request, safe methods included, so no call can forget it. */
export const csrfMiddleware: Middleware = {
    onRequest({ request }) {
        request.headers.set(CSRF_HEADER, CSRF_HEADER_VALUE);
        return request;
    },
};
