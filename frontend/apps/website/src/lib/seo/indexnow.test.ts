import { describe, expect, it } from 'vitest';
import { buildRobotsTxt } from './robots';
import { indexNowKeyResponse } from './seo-responses.server';

const KEY = '0123456789abcdef0123456789abcdef';

describe('indexNowKeyResponse', () => {
    it('serves the key as plain text', async () => {
        const response = indexNowKeyResponse({ INDEXNOW_KEY: KEY });
        expect(response.status).toBe(200);
        expect(response.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
        expect(await response.text()).toBe(KEY);
    });

    it('is not found without a key or with an invalid one', () => {
        expect(indexNowKeyResponse({}).status).toBe(404);
        expect(indexNowKeyResponse({ INDEXNOW_KEY: '' }).status).toBe(404);
        expect(indexNowKeyResponse({ INDEXNOW_KEY: 'short' }).status).toBe(404);
        expect(indexNowKeyResponse({ INDEXNOW_KEY: 'has spaces in it' }).status).toBe(404);
    });

    it('is not disallowed for crawlers', () => {
        expect(buildRobotsTxt('https://www.example.be')).not.toContain('Disallow: /indexnow');
    });
});
