import type { paths } from '@generated/schema';
import { useRouter } from '@tanstack/react-router';
import createClient from 'openapi-fetch';
import { currentReturnUrl, redirectToLogin } from '@/lib/auth/login-redirect';
import { csrfMiddleware } from './csrf-middleware';
import { createUnauthorizedMiddleware } from './unauthorized-middleware';

type ApiClientOptions = {
    /** What a 401 does; by default the browser goes to the login and comes back to this page. */
    onUnauthorized?: () => void;
    /** Tests only: the SPA calls its own origin, so there is no base URL to set in the app. */
    baseUrl?: string;
    fetch?: typeof fetch;
};

/**
 * The typed Admin API client. Same origin: every call goes to the BFF, which attaches the session's
 * access token and forwards it to the Admin API, so there is no browser-visible API URL.
 */
export const createApiClient = ({
    onUnauthorized = () => redirectToLogin(currentReturnUrl()),
    baseUrl,
    fetch,
}: ApiClientOptions = {}) => {
    const client = createClient<paths>({ baseUrl, fetch });
    client.use(csrfMiddleware);
    client.use(createUnauthorizedMiddleware(onUnauthorized));
    return client;
};

export type ApiClient = ReturnType<typeof createApiClient>;

/** The client on the router context: the one instance wired with the CSRF and 401 middleware. */
export const useApiClient = (): ApiClient => useRouter().options.context.apiClient;
