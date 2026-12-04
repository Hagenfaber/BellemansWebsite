import { HTTP_STATUS } from '@/lib/api/api-error';
import { BFF_ENDPOINTS } from './bff-endpoints';

/** `GET /bff/session`: who is signed in, from the ID token the BFF keeps in its session cookie. */
export type Session = {
    name: string;
    email: string | null;
    roles: string[];
};

/** The BFF answered something other than a session or a 401: a login would not fix it. */
export class SessionUnavailableError extends Error {
    constructor(status: number) {
        super(`GET ${BFF_ENDPOINTS.session} answered ${status}.`);
        this.name = 'SessionUnavailableError';
    }
}

const toSession = (body: Partial<Session>): Session => ({
    name: body.name ?? '',
    email: body.email ?? null,
    roles: Array.isArray(body.roles) ? body.roles : [],
});

/** The current session, or null when there is none (401). */
export const fetchSession = async (fetcher: typeof fetch = fetch): Promise<Session | null> => {
    const response = await fetcher(BFF_ENDPOINTS.session, {
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
    });
    if (response.status === HTTP_STATUS.unauthorized) {
        return null;
    }

    if (!response.ok) {
        throw new SessionUnavailableError(response.status);
    }

    return toSession((await response.json()) as Partial<Session>);
};
