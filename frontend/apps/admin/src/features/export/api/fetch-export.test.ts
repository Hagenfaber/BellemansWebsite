import { describe, expect, it, vi } from 'vitest';
import { ApiError, UnauthorizedError } from '@/lib/api/api-error';
import { createApiClient } from '@/lib/api/client';
import { fetchExport } from './fetch-export';

const BASE_URL = 'http://admin.test';

const clientAnswering = (response: () => Response) => {
    const requests: Request[] = [];
    const fetch = vi.fn(async (input: Request) => {
        requests.push(input);
        return response();
    }) as unknown as typeof globalThis.fetch;
    return { client: createApiClient({ baseUrl: BASE_URL, fetch, onUnauthorized: vi.fn() }), requests };
};

const EXPORT = { languages: [{ code: 'nl' }], pages: [], redirects: [] };

describe('fetchExport', () => {
    it('downloads GET /api/export as a blob, exactly as the API sent it', async () => {
        const body = JSON.stringify(EXPORT);
        const { client, requests } = clientAnswering(
            () => new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } }),
        );

        const blob = await fetchExport(client);

        expect(requests[0]?.method).toBe('GET');
        expect(new URL(requests[0]?.url ?? '').pathname).toBe('/api/export');
        expect(blob).toBeInstanceOf(Blob);
        expect(await blob.text()).toBe(body);
    });

    it('fails with an ApiError carrying the problem', async () => {
        const { client } = clientAnswering(
            () =>
                new Response(JSON.stringify({ title: 'Forbidden', status: 403 }), {
                    status: 403,
                    headers: { 'Content-Type': 'application/problem+json' },
                }),
        );

        const error = await fetchExport(client).catch((failure: unknown) => failure);

        expect(error).toBeInstanceOf(ApiError);
        expect((error as ApiError).status).toBe(403);
        expect((error as ApiError).problem?.title).toBe('Forbidden');
    });

    it('fails with an ApiError on a server error without a body', async () => {
        const { client } = clientAnswering(() => new Response('', { status: 500 }));

        await expect(fetchExport(client)).rejects.toMatchObject({ name: 'ApiError', status: 500 });
    });

    it('fails with an UnauthorizedError when the session is gone', async () => {
        const { client } = clientAnswering(() => new Response(null, { status: 401 }));

        await expect(fetchExport(client)).rejects.toBeInstanceOf(UnauthorizedError);
    });
});
