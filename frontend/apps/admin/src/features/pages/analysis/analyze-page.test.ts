import { describe, expect, it } from 'vitest';
import { analyzePage, overallRating } from './analyze-page';

const paper = {
    text:
        '<h1>Sportpsycholoog voor atleten</h1>' +
        '<p>Een sportpsycholoog helpt atleten om beter te presteren. Bovendien leer je omgaan met druk. ' +
        'Wij begeleiden sporters in Vlaanderen.</p><h2>Mentale training</h2>' +
        '<p>Mentale training is belangrijk. Daarom werken we samen met trainers.</p>' +
        '<p><a href="/contact">Maak een afspraak</a></p><img src="/media/a" alt="De sportpsycholoog aan het werk">',
    keyphrase: 'sportpsycholoog',
    title: 'Sportpsycholoog | Build your edge',
    description: 'Een sportpsycholoog voor atleten in Vlaanderen.',
    slug: 'sportpsycholoog',
    permalink: 'https://buildyouredge.be/sportpsycholoog',
    locale: 'nl_BE',
    titleWidth: 400,
};

describe('analyzePage', () => {
    it('analyses a Dutch page for SEO and readability, with Dutch messages, worst first', () => {
        const analysis = analyzePage({ paper, language: 'nl', uiLocale: 'nl' });

        expect(analysis.seo).not.toBeNull();
        const seo = analysis.seo?.results ?? [];
        expect(seo.map((result) => result.identifier)).toEqual(
            expect.arrayContaining(['introductionKeyword', 'keyphraseLength', 'textLength', 'internalLinks']),
        );
        expect(seo.find((result) => result.identifier === 'introductionKeyword')?.rating).toBe('good');
        expect(seo.find((result) => result.identifier === 'textLength')?.rating).toBe('bad');
        expect(seo.find((result) => result.identifier === 'textLength')?.text).toContain('woorden');
        const order = seo.map((result) => ['error', 'bad', 'ok', 'feedback', 'good'].indexOf(result.rating));
        expect(order).toEqual([...order].sort((a, b) => a - b));
        expect(analysis.readability.results.length).toBeGreaterThan(0);
        expect(analysis.readability.score).toBeGreaterThan(0);
    });

    it('leaves out the SEO assessments without a keyphrase, and speaks English for an English admin', () => {
        const analysis = analyzePage({ paper: { ...paper, keyphrase: ' ' }, language: 'nl', uiLocale: 'en' });

        expect(analysis.seo).toBeNull();
        expect(analysis.readability.results.map((result) => result.text).join(' ')).toMatch(/Great|Well done|Good/);
    });
});

describe('overallRating', () => {
    it('follows Yoast: up to 40 bad, up to 70 ok, else good', () => {
        expect([0, 40, 41, 70, 71].map(overallRating)).toEqual(['bad', 'bad', 'ok', 'ok', 'good']);
    });
});
