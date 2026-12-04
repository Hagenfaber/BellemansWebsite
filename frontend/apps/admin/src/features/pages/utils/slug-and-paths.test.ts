import { describe, expect, it } from 'vitest';
import { absoluteUrl, breadcrumbUrl, pagePath } from './page-paths';
import { slugify, slugProblem } from './slug';

describe('slugify', () => {
    it('makes lowercase ASCII words joined by hyphens', () => {
        expect(slugify('Over mij & mijn aanpak')).toBe('over-mij-mijn-aanpak');
        expect(slugify('  Prestatiepsychologie für Teams!  ')).toBe('prestatiepsychologie-fur-teams');
        expect(slugify('Ça va — très bien')).toBe('ca-va-tres-bien');
        expect(slugify('***')).toBe('');
    });

    it('stays within 80 characters without a trailing hyphen', () => {
        const slug = slugify(`${'woord '.repeat(30)}`);

        expect(slug.length).toBeLessThanOrEqual(80);
        expect(slug.endsWith('-')).toBe(false);
    });
});

describe('slugProblem', () => {
    const context = { isHome: false, languageCodes: ['nl', 'en', 'fr'], takenSlugs: ['teams'] };

    it('accepts a valid, free slug', () => {
        expect(slugProblem('mentale-training', context)).toBeUndefined();
    });

    it('names what is wrong', () => {
        expect(slugProblem('', context)).toBe('empty');
        expect(slugProblem('Mentale Training', context)).toBe('invalid');
        expect(slugProblem('a--b', context)).toBe('invalid');
        expect(slugProblem('en', context)).toBe('languageCode');
        expect(slugProblem('teams', context)).toBe('duplicate');
    });

    it('requires the empty slug for the home page', () => {
        expect(slugProblem('', { ...context, isHome: true })).toBeUndefined();
        expect(slugProblem('home', { ...context, isHome: true })).toBe('invalid');
    });
});

describe('page paths', () => {
    it('prefixes other languages and leaves the default one bare', () => {
        expect(pagePath('over', 'nl', 'nl')).toBe('/over');
        expect(pagePath('', 'nl', 'nl')).toBe('/');
        expect(pagePath('about', 'en', 'nl')).toBe('/en/about');
        expect(pagePath('', 'en', 'nl')).toBe('/en');
    });

    it('builds the public URL and Google breadcrumb', () => {
        expect(absoluteUrl('https://buildyouredge.be/', '/en/about')).toBe('https://buildyouredge.be/en/about');
        expect(breadcrumbUrl('https://buildyouredge.be', '/en/about')).toBe('buildyouredge.be › en › about');
        expect(breadcrumbUrl('https://buildyouredge.be', '/')).toBe('buildyouredge.be');
    });
});
