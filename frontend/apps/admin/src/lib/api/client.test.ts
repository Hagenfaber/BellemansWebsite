import { describe, expect, it, vi } from 'vitest';
import { UnauthorizedError } from './api-error';
import { createApiClient } from './client';
import { CSRF_HEADER, CSRF_HEADER_VALUE } from './csrf-middleware';

const BASE_URL = 'http://admin.test';

/** A client whose requests land in `requests`, answered with `response`. */
const clientAnswering = (response: () => Response, onUnauthorized = vi.fn()) => {
    const requests: Request[] = [];
    const fetch = vi.fn(async (input: Request) => {
        requests.push(input);
        return response();
    }) as unknown as typeof globalThis.fetch;
    const client = createApiClient({ baseUrl: BASE_URL, fetch, onUnauthorized });
    return { client, requests, onUnauthorized };
};

const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('CSRF header', () => {
    it('puts X-CSRF: 1 on an unsafe request', async () => {
        const { client, requests } = clientAnswering(() =>
            json({ revision: 4, updatedAt: '2026-12-04T14:00:00Z', issues: [] }),
        );

        await client.PUT('/api/pages/{id}/draft', {
            params: { path: { id: '0193a6a0-0000-7000-8000-000000000001' } },
            body: { revision: 3, document: { sections: [] } },
        });

        expect(requests[0]?.method).toBe('PUT');
        expect(requests[0]?.headers.get(CSRF_HEADER)).toBe(CSRF_HEADER_VALUE);
    });

    it('puts it on a safe request too, so no call can forget it', async () => {
        const { client, requests } = clientAnswering(() => json([]));

        await client.GET('/api/languages');

        expect(requests[0]?.headers.get(CSRF_HEADER)).toBe(CSRF_HEADER_VALUE);
    });

    it('keeps the key in the path intact', async () => {
        const { client, requests } = clientAnswering(() => json({}));

        await client.DELETE('/api/languages/{code}', { params: { path: { code: 'nl-BE' } } });

        expect(new URL(requests[0]?.url ?? '').pathname).toBe('/api/languages/nl-BE');
    });
});

describe('401 from the BFF', () => {
    it('hands control to onUnauthorized and fails the request', async () => {
        const { client, onUnauthorized } = clientAnswering(() => new Response(null, { status: 401 }));

        await expect(client.GET('/api/languages')).rejects.toBeInstanceOf(UnauthorizedError);
        expect(onUnauthorized).toHaveBeenCalledTimes(1);
    });

    it('leaves a 403 to the caller', async () => {
        const { client, onUnauthorized } = clientAnswering(() => json({ status: 403 }, 403));

        const result = await client.POST('/api/languages', { body: { code: 'fr', name: 'Français' } });

        expect(result.response.status).toBe(403);
        expect(onUnauthorized).not.toHaveBeenCalled();
    });
});
