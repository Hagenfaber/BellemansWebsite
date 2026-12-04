import { describe, expect, it, vi } from 'vitest';
import { FALLBACK_SITE_CONFIG, fetchSiteConfig } from './site-config';

const answering = (response: Response | Error) =>
    vi.fn(async () => {
        if (response instanceof Error) {
            throw response;
        }

        return response;
    }) as unknown as typeof fetch;

describe('fetchSiteConfig', () => {
    it('reads the website URL from the BFF, without a trailing slash', async () => {
        const fetcher = answering(Response.json({ websiteUrl: 'https://www.site.test/' }));

        expect(await fetchSiteConfig(fetcher)).toEqual({ websiteUrl: 'https://www.site.test' });
        expect(fetcher).toHaveBeenCalledWith('/bff/config', expect.anything());
    });

    it('falls back on an error, a missing BFF or an unusable value', async () => {
        expect(await fetchSiteConfig(answering(new TypeError('Failed to fetch')))).toEqual(FALLBACK_SITE_CONFIG);
        expect(await fetchSiteConfig(answering(new Response(null, { status: 404 })))).toEqual(FALLBACK_SITE_CONFIG);
        expect(await fetchSiteConfig(answering(Response.json({ websiteUrl: 'javascript:alert(1)' })))).toEqual(
            FALLBACK_SITE_CONFIG,
        );
        expect(await fetchSiteConfig(answering(Response.json({})))).toEqual(FALLBACK_SITE_CONFIG);
    });
});
