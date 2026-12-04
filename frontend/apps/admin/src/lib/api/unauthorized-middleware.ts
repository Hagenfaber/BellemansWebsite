import type { Middleware } from 'openapi-fetch';
import { HTTP_STATUS, UnauthorizedError } from './api-error';

/**
 * A 401 from /api means the BFF session ended (expired, or signed out in another tab). Hands control to
 * `onUnauthorized`, which sends the browser to the login, and fails the request with an
 * {@link UnauthorizedError} so no caller treats the empty answer as data.
 */
export const createUnauthorizedMiddleware = (onUnauthorized: () => void): Middleware => ({
    onResponse({ response }) {
        if (response.status !== HTTP_STATUS.unauthorized) {
            return undefined;
        }

        onUnauthorized();
        throw new UnauthorizedError();
    },
});
