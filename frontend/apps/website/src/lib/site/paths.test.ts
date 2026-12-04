import { describe, expect, it } from 'vitest';
import { isSitePath, languageForPath, languageHomePath, toAbsoluteUrl, toSplat, withSearch } from './paths';
import { DUTCH, ENGLISH, LANGUAGES } from './test-fixtures';

describe('languageHomePath', () => {
    it('is the root for the default language and the bare prefix for others', () => {
        expect(languageHomePath('nl', 'nl')).toBe('/');
        expect(languageHomePath('en', 'nl')).toBe('/en');
    });
});

describe('toSplat and toAbsoluteUrl', () => {
    it.each([
        ['/', ''],
        ['/over', 'over'],
        ['/en/over', 'en/over'],
    ])('turns %s into the splat %s', (path, splat) => {
        expect(toSplat(path)).toBe(splat);
    });

    it('prefixes the site origin', () => {
        expect(toAbsoluteUrl('https://www.example.be', '/en/over')).toBe('https://www.example.be/en/over');
    });
});

describe('isSitePath', () => {
    it.each(['/', '/over', '/en/over', '/oud-adres'])('accepts %s', (path) => {
        expect(isSitePath(path)).toBe(true);
    });

    it.each([
        'over',
        '//evil.example',
        'https://evil.example/',
        '/a\\b',
        42,
        undefined,
        `/${'a'.repeat(2048)}`,
    ])('rejects %s', (path) => {
        expect(isSitePath(path)).toBe(false);
    });
});

describe('withSearch', () => {
    it('keeps the query string on a redirect target without one', () => {
        expect(withSearch('/over', '?utm=x')).toBe('/over?utm=x');
    });

    it('leaves targets with their own query, or no query to add, alone', () => {
        expect(withSearch('/over?a=1', '?utm=x')).toBe('/over?a=1');
        expect(withSearch('/over', '')).toBe('/over');
    });
});

describe('languageForPath (404 chrome)', () => {
    it('keeps a published non-default language prefix', () => {
        expect(languageForPath('/en/bestaat-niet', LANGUAGES)).toBe('en');
        expect(languageForPath('/en', LANGUAGES)).toBe('en');
    });

    it('falls back to the default language otherwise', () => {
        expect(languageForPath('/bestaat-niet', LANGUAGES)).toBe('nl');
        expect(languageForPath('/fr/over', LANGUAGES)).toBe('nl');
        expect(languageForPath('/nl/over', LANGUAGES)).toBe('nl');
        expect(languageForPath('/en/over', [DUTCH])).toBe('nl');
    });

    it('is undefined without a default language', () => {
        expect(languageForPath('/over', [ENGLISH])).toBeUndefined();
    });
});
