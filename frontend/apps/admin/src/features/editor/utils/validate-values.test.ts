import { describe, expect, it } from 'vitest';
import { fixtureContentModel } from '@/features/content-model/utils';
import { validateValues } from './validate-values';

const model = fixtureContentModel();
const heroFields = model.sectionTypes[0]?.fields ?? [];
const cardFields = model.sectionTypes[1]?.fields ?? [];
const context = { containerPath: 'sections[0].values', defaultLanguage: 'nl' };

const codesAt = (values: Record<string, unknown>, fields = heroFields) =>
    validateValues(fields, values, context).map((issue) => `${issue.severity}:${issue.code}@${issue.path}`);

describe('validateValues', () => {
    it('warns about required values missing in the default language', () => {
        expect(codesAt({ layout: 'split', title: { en: 'Only English' } })).toEqual([
            'warning:required@sections[0].values.title.nl',
            'warning:required@sections[0].values.image.nl',
        ]);
    });

    it('refuses text over the limit and line breaks in a one-line text, per language', () => {
        const issues = codesAt({
            layout: 'split',
            image: { nl: { mediaId: 'm', alt: 'Foto' } },
            title: { nl: 'Kort', en: 'x'.repeat(21) },
            body: { nl: 'Mag\nmeerdere regels' },
        });

        expect(issues).toEqual(['error:tooLong@sections[0].values.title.en']);
        expect(
            codesAt({ layout: 'split', image: { nl: { mediaId: 'm', alt: 'a' } }, title: { nl: 'Twee\nregels' } }),
        ).toEqual(['error:singleLine@sections[0].values.title.nl']);
    });

    it('flags missing alt texts, bad link targets, missing link labels and unknown options', () => {
        const issues = codesAt({
            title: { nl: 'Titel' },
            image: { nl: { mediaId: 'm', alt: ' ' } },
            button: { nl: { label: '', target: { kind: 'url', url: 'javascript:alert(1)' } } },
            layout: 'diagonal',
        });

        expect(issues).toEqual([
            'warning:missingAlt@sections[0].values.image.nl.alt',
            'warning:missingLinkLabel@sections[0].values.button.nl.label',
            'error:invalidUrl@sections[0].values.button.nl.target',
            'error:invalidOption@sections[0].values.layout',
        ]);
    });

    it('accepts https, mailto and tel links and page links', () => {
        for (const target of [
            { kind: 'url', url: 'https://example.test' },
            { kind: 'url', url: 'mailto:info@example.test' },
            { kind: 'url', url: 'tel:+32 470 12 34 56' },
            { kind: 'page', pageId: 'p1' },
        ]) {
            const values = {
                title: { nl: 'T' },
                image: { nl: { mediaId: 'm', alt: 'a' } },
                layout: 'split',
                button: { nl: { label: 'Ga', target } },
            };
            expect(codesAt(values)).toEqual([]);
        }
    });

    it('checks list sizes and the fields of every item, with item paths', () => {
        expect(codesAt({ items: [] }, cardFields)).toEqual(['warning:tooFewItems@sections[0].values.items']);

        const four = Array.from({ length: 4 }, (_, index) => ({ id: `i${index}`, values: { title: { nl: 'Kaart' } } }));
        expect(codesAt({ items: four }, cardFields)).toEqual(['error:tooManyItems@sections[0].values.items']);

        expect(codesAt({ items: [{ id: 'a', values: { icon: 'unknown' } }] }, cardFields)).toEqual([
            'error:invalidOption@sections[0].values.items[0].values.icon',
            'warning:required@sections[0].values.items[0].values.title.nl',
        ]);
    });
});
