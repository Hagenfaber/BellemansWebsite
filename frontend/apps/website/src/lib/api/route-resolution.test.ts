import { describe, expect, it } from 'vitest';
import { buildPage } from '@/lib/site/test-fixtures';
import { isRedirectResolution, redirectStatus } from './route-resolution';

describe('isRedirectResolution', () => {
    it('tells redirects from pages', () => {
        expect(isRedirectResolution({ kind: 'redirect', location: '/over', statusCode: 301 })).toBe(true);
        expect(isRedirectResolution({ kind: 'page', language: 'nl', page: buildPage() })).toBe(false);
    });
});

describe('redirectStatus', () => {
    it('accepts the status as a number or a numeric string', () => {
        expect(redirectStatus(301)).toBe(301);
        expect(redirectStatus(302)).toBe(302);
        expect(redirectStatus('302')).toBe(302);
    });

    it('falls back to a permanent redirect for anything else', () => {
        expect(redirectStatus('307')).toBe(301);
        expect(redirectStatus('x')).toBe(301);
    });
});
