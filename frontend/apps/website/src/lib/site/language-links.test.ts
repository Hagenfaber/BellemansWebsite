import { describe, expect, it } from 'vitest';
import { buildLanguageLinks } from './language-links';
import { DUTCH, ENGLISH, LANGUAGES } from './test-fixtures';

const FRENCH = { code: 'fr', name: 'Français', isDefault: false };
const OVER_ALTERNATES = [
    { language: 'nl', href: '/over' },
    { language: 'en', href: '/en/about' },
];

describe('buildLanguageLinks', () => {
    it('links every published language to the same page, marking the current one', () => {
        expect(
            buildLanguageLinks({
                language: 'nl',
                defaultLanguage: 'nl',
                languages: LANGUAGES,
                alternates: OVER_ALTERNATES,
            }),
        ).toEqual([
            { code: 'nl', label: 'NL', name: 'Nederlands', href: '/over', current: true },
            { code: 'en', label: 'EN', name: 'English', href: '/en/about', current: false },
        ]);
    });

    it('marks the non-default language current on its own page', () => {
        const links = buildLanguageLinks({
            language: 'en',
            defaultLanguage: 'nl',
            languages: LANGUAGES,
            alternates: OVER_ALTERNATES,
        });
        expect(links.filter((link) => link.current).map((link) => link.code)).toEqual(['en']);
    });

    it("links a language the page is not published in to that language's home page", () => {
        const links = buildLanguageLinks({
            language: 'nl',
            defaultLanguage: 'nl',
            languages: [DUTCH, ENGLISH, FRENCH],
            alternates: OVER_ALTERNATES,
        });
        expect(links.map(({ label, href }) => `${label} ${href}`)).toEqual(['NL /over', 'EN /en/about', 'FR /fr']);
    });

    it('links to the home pages on a 404 (no alternates)', () => {
        const links = buildLanguageLinks({
            language: 'en',
            defaultLanguage: 'nl',
            languages: LANGUAGES,
            alternates: [],
        });
        expect(links.map((link) => link.href)).toEqual(['/', '/en']);
    });

    it('is empty when only one language is published', () => {
        expect(
            buildLanguageLinks({
                language: 'nl',
                defaultLanguage: 'nl',
                languages: [DUTCH],
                alternates: OVER_ALTERNATES,
            }),
        ).toEqual([]);
    });
});
