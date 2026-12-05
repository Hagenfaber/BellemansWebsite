import { describe, expect, it } from 'vitest';
import { buildFaqQuestions, markdownToPlainText } from './faq-structured-data';

describe('markdownToPlainText', () => {
    it('drops emphasis, keeps link labels and joins lines', () => {
        expect(markdownToPlainText('Prijs op **aanvraag**, zie [contact](/contact).')).toBe(
            'Prijs op aanvraag, zie contact.',
        );
        expect(markdownToPlainText('- Ademhaling\n- *Focus*\n\n1. Stap')).toBe('Ademhaling Focus Stap');
    });
});

describe('buildFaqQuestions', () => {
    it('builds a Question for every complete question', () => {
        expect(
            buildFaqQuestions([
                { question: 'Moet ik ervaring hebben?', answer: 'Nee, voor **iedereen**.' },
                { question: 'Leeg antwoord', answer: '  ' },
                { question: '', answer: 'Zonder vraag' },
            ]),
        ).toEqual([
            {
                '@type': 'Question',
                name: 'Moet ik ervaring hebben?',
                acceptedAnswer: { '@type': 'Answer', text: 'Nee, voor iedereen.' },
            },
        ]);
    });

    it('is empty without complete questions', () => {
        expect(buildFaqQuestions([])).toEqual([]);
        expect(buildFaqQuestions([{ question: 'Vraag', answer: '' }])).toEqual([]);
    });
});
