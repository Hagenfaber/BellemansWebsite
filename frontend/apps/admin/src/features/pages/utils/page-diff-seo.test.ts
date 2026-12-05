import { describe, expect, it } from 'vitest';
import { fixtureContentModel } from '@/features/content-model/utils';
import type { PageDocument } from '@/features/editor/types';
import { emptyLocalized } from '@/features/editor/utils';
import { diffPages } from './page-diff';
import { validatePage } from './page-validation';
import { missingAltTexts, seoChecks, truncateForSnippet } from './seo-checks';

const model = fixtureContentModel();
const context = { pageLabel: () => undefined, languages: ['nl', 'en'] };

const page = (overrides: Partial<PageDocument> = {}): PageDocument => ({
    showInNavigation: true,
    localized: { nl: { ...emptyLocalized('over', 'Over'), published: true } },
    sections: [
        {
            id: 'a',
            type: 'hero',
            hidden: false,
            values: { title: { nl: 'Welkom' }, layout: 'split', image: { nl: { mediaId: 'm', alt: '' } } },
        },
        { id: 'b', type: 'cards', hidden: false, values: { items: [] } },
    ],
    ...overrides,
});

describe('diffPages', () => {
    it('lists everything as added for a page that was never published', () => {
        const changes = diffPages(null, page(), model, context);

        expect(changes.filter((change) => change.after === 'Sectie toegevoegd').map((change) => change.scope)).toEqual([
            'Hero (sectie 1)',
            'Kaarten (sectie 2)',
        ]);
    });

    it('reports settings, hidden, removed and reordered sections and changed fields', () => {
        const before = page();
        const after = page({
            showInNavigation: false,
            localized: { nl: { ...emptyLocalized('over-mij', 'Over'), published: true } },
            sections: [
                {
                    ...before.sections[0],
                    id: 'a',
                    type: 'hero',
                    hidden: true,
                    values: { ...before.sections[0]?.values, title: { nl: 'Hallo' } },
                },
            ],
        });

        const changes = diffPages(before, after, model, context).map((c) => [
            c.scope,
            c.label,
            c.language ?? '',
            c.before,
            c.after,
        ]);

        expect(changes).toEqual([
            ['Pagina-instellingen', 'In het menu', '', 'Ja', 'Nee'],
            ['Pagina-instellingen', 'Slug', 'nl', 'over', 'over-mij'],
            ['Hero (sectie 1)', '', '', '', 'Sectie verborgen'],
            ['Hero (sectie 1)', 'Titel', 'nl', 'Welkom', 'Hallo'],
            ['Kaarten (sectie 1)', '', '', 'Sectie verwijderd', ''],
        ]);
    });

    it('reports a changed focus keyphrase per language', () => {
        const before = page();
        const after = page({
            localized: {
                nl: { ...emptyLocalized('over', 'Over'), published: true, focusKeyphrase: 'sportpsycholoog' },
            },
        });

        expect(diffPages(before, after, model, context).map((c) => [c.label, c.language, c.before, c.after])).toEqual([
            ['Focuszoekterm', 'nl', '—', 'sportpsycholoog'],
        ]);
    });

    it('notices sections that only moved', () => {
        const before = page();
        const after = page({ sections: [...before.sections].reverse() });

        expect(diffPages(before, after, model, context).map((change) => change.scope)).toEqual([
            'Volgorde van de secties',
        ]);
    });
});

describe('SEO checks', () => {
    it('finds images without alt text, after language fallback, skipping hidden sections', () => {
        expect(missingAltTexts(page().sections, model, { language: 'en', defaultLanguage: 'nl' })).toEqual([
            'Hero · Afbeelding',
        ]);

        const hidden = page().sections.map((section) => ({ ...section, hidden: true }));
        expect(missingAltTexts(hidden, model, { language: 'nl', defaultLanguage: 'nl' })).toEqual([]);
    });

    it('checks title and description lengths and flags noindex and a missing share image', () => {
        const localized = {
            ...emptyLocalized('over', 'Over'),
            published: true,
            metaTitle: 'Kort',
            metaDescription: 'x'.repeat(170),
            noIndex: true,
        };

        const checks = seoChecks({ localized, sections: [], model, language: 'nl', defaultLanguage: 'nl' });

        expect(checks.map((check) => `${check.severity}:${check.message.slice(0, 30)}`)).toEqual([
            'info:De SEO-titel is kort; een tite',
            'warning:De meta-omschrijving is lang; ',
            'info:Deze pagina is verborgen voor ',
            'info:Geen eigen deelafbeelding: de ',
        ]);
    });

    it('warns about a missing title and description and an unpublished language', () => {
        const checks = seoChecks({ localized: undefined, sections: [], model, language: 'en', defaultLanguage: 'nl' });

        expect(checks.slice(0, 3).map((check) => check.severity)).toEqual(['info', 'warning', 'warning']);
    });

    it('cuts a snippet at a word with an ellipsis', () => {
        expect(truncateForSnippet('Mentale training voor topsporters en teams', 20)).toBe('Mentale training…');
        expect(truncateForSnippet('Kort', 20)).toBe('Kort');
    });
});

describe('validatePage', () => {
    it('checks every slug and every section with the API paths', () => {
        const document = page({
            localized: { nl: { ...emptyLocalized('teams', 'Over'), published: true }, en: emptyLocalized('en', '') },
        });

        const issues = validatePage(document, {
            model,
            defaultLanguage: 'nl',
            isHome: false,
            languageCodes: ['nl', 'en'],
            takenSlugs: (language) => (language === 'nl' ? ['teams'] : []),
        });

        expect(issues.map((issue) => `${issue.code}@${issue.path}`)).toEqual([
            'slug.duplicate@localized.nl.slug',
            'slug.languageCode@localized.en.slug',
            'missingAlt@sections[0].values.image.nl.alt',
            'tooFewItems@sections[1].values.items',
        ]);
    });
});
