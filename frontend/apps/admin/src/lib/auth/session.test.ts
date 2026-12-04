import { describe, expect, it, vi } from 'vitest';
import { fetchSession, SessionUnavailableError } from './session';

const answering = (response: Response) => vi.fn(async () => response) as unknown as typeof fetch;

describe('fetchSession', () => {
    it('asks the BFF for the session', async () => {
        const fetcher = answering(Response.json({ name: 'Admin', email: null, roles: ['content-admin'] }));

        const session = await fetchSession(fetcher);

        expect(session).toEqual({ name: 'Admin', email: null, roles: ['content-admin'] });
        expect(fetcher).toHaveBeenCalledWith('/bff/session', expect.objectContaining({ credentials: 'same-origin' }));
    });

    it('is null without a session (401)', async () => {
        expect(await fetchSession(answering(new Response(null, { status: 401 })))).toBeNull();
    });

    it('fails on any other error, which a login would not fix', async () => {
        await expect(fetchSession(answering(new Response(null, { status: 502 })))).rejects.toBeInstanceOf(
            SessionUnavailableError,
        );
    });

    it('tolerates a session without email or roles', async () => {
        expect(await fetchSession(answering(Response.json({ name: 'Editor' })))).toEqual({
            name: 'Editor',
            email: null,
            roles: [],
        });
    });
});
