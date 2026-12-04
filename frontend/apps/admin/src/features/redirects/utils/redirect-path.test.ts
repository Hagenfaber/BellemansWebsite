import { describe, expect, it } from 'vitest';
import { normalizeRedirectPath, redirectPathError } from './redirect-path';
import { REDIRECT_PATH_MAX_LENGTH } from './redirect-rules';
import { REDIRECT_RULE_MESSAGES } from './redirects-text';

describe('normalizeRedirectPath', () => {
    it('collapses repeated slashes', () => {
        expect(normalizeRedirectPath('//oude//pagina///sub')).toBe('/oude/pagina/sub');
    });

    it('strips a trailing slash', () => {
        expect(normalizeRedirectPath('/oude-pagina/')).toBe('/oude-pagina');
        expect(normalizeRedirectPath('/en/over//')).toBe('/en/over');
    });

    it('keeps the root as it is', () => {
        expect(normalizeRedirectPath('/')).toBe('/');
        expect(normalizeRedirectPath('///')).toBe('/');
    });

    it('trims and lowercases, like the Admin API', () => {
        expect(normalizeRedirectPath('  /Oude-Pagina  ')).toBe('/oude-pagina');
    });

    it('leaves an already normalised path alone', () => {
        expect(normalizeRedirectPath('/en/about-us')).toBe('/en/about-us');
    });
});

describe('redirectPathError', () => {
    it('accepts site paths', () => {
        for (const path of ['/', '/over', '/en/about-us', '/oude//pagina/', ' /met-spaties-rond ']) {
            expect(redirectPathError(path)).toBeUndefined();
        }
    });

    it('asks for a path when there is none', () => {
        expect(redirectPathError('')).toBe(REDIRECT_RULE_MESSAGES.pathRequired);
        expect(redirectPathError('   ')).toBe(REDIRECT_RULE_MESSAGES.pathRequired);
    });

    it('requires a leading slash', () => {
        expect(redirectPathError('oude-pagina')).toBe(REDIRECT_RULE_MESSAGES.pathLeadingSlash);
        expect(redirectPathError('https://example.com/oud')).toBe(REDIRECT_RULE_MESSAGES.pathLeadingSlash);
    });

    it('refuses spaces inside the path', () => {
        expect(redirectPathError('/oude pagina')).toBe(REDIRECT_RULE_MESSAGES.pathWhitespace);
        expect(redirectPathError('/oude\tpagina')).toBe(REDIRECT_RULE_MESSAGES.pathWhitespace);
    });

    it('refuses a query string or a fragment', () => {
        expect(redirectPathError('/pagina?ref=mail')).toBe(REDIRECT_RULE_MESSAGES.pathQueryOrFragment);
        expect(redirectPathError('/pagina#contact')).toBe(REDIRECT_RULE_MESSAGES.pathQueryOrFragment);
    });

    it('refuses a path longer than the Admin API stores', () => {
        const longest = `/${'a'.repeat(REDIRECT_PATH_MAX_LENGTH - 1)}`;
        expect(redirectPathError(longest)).toBeUndefined();
        expect(redirectPathError(`${longest}a`)).toBe(REDIRECT_RULE_MESSAGES.pathTooLong);
    });
});
