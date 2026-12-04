import { describe, expect, it } from 'vitest';
import { buildFaqStructuredData, markdownToPlainText } from './faq-structured-data';

describe('markdownToPlainText', () => {
    it('drops emphasis, keeps link labels and joins lines', () => {
        expect(markdownToPlainText('Prijs op **aanvraag**, zie [contact](/contact).')).toBe(
            'Prijs op aanvraag, zie contact.',
        );
        expect(markdownToPlainText('- Ademhaling\n- *Focus*\n\n1. Stap')).toBe('Ademhaling Focus Stap');
    });
});

describe('buildFaqStructuredData', () => {
    it('builds FAQPage with every complete question', () => {
        expect(
            buildFaqStructuredData([
                { question: 'Moet ik ervaring hebben?', answer: 'Nee, voor **iedereen**.' },
                { question: 'Leeg antwoord', answer: '  ' },
                { question: '', answer: 'Zonder vraag' },
            ]),
        ).toEqual({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: [
                {
                    '@type': 'Question',
                    name: 'Moet ik ervaring hebben?',
                    acceptedAnswer: { '@type': 'Answer', text: 'Nee, voor iedereen.' },
                },
            ],
        });
    });

    it('is undefined without complete questions', () => {
        expect(buildFaqStructuredData([])).toBeUndefined();
        expect(buildFaqStructuredData([{ question: 'Vraag', answer: '' }])).toBeUndefined();
    });
});
