import { describe, expect, it } from 'vitest';
import { fixtureContentModel } from '@/features/content-model/utils';
import { diffValues } from './values-diff';

const model = fixtureContentModel();
const heroFields = model.sectionTypes[0]?.fields ?? [];
const cardFields = model.sectionTypes[1]?.fields ?? [];
const context = { pageLabel: (id: string) => (id === 'p2' ? 'Contact' : undefined), languages: ['nl', 'en'] };

describe('diffValues', () => {
    it('lists changed values field by field and language by language, readable', () => {
        const before = { title: { nl: 'Oud' }, layout: 'split', dark: true };
        const after = {
            title: { nl: 'Nieuw', en: 'New' },
            layout: 'background',
            dark: false,
            button: { nl: { label: 'Bel ons', target: { kind: 'page', pageId: 'p2' } } },
        };

        expect(diffValues(heroFields, before, after, context)).toEqual([
            { label: 'Titel', language: 'nl', before: 'Oud', after: 'Nieuw' },
            { label: 'Titel', language: 'en', before: '—', after: 'New' },
            { label: 'Knop', language: 'nl', before: '—', after: 'Bel ons → Contact' },
            { label: 'Opmaak', before: 'Naast elkaar', after: 'Achtergrond' },
            { label: 'Donker', before: 'Ja', after: 'Nee' },
        ]);
    });

    it('is empty when nothing changed', () => {
        const values = { title: { nl: 'Zelfde' }, layout: 'split' };

        expect(diffValues(heroFields, values, structuredClone(values), context)).toEqual([]);
    });

    it('names list items by number and reports added, removed and changed items', () => {
        const before = {
            items: [
                { id: 'a', values: { title: { nl: 'Focus' } } },
                { id: 'b', values: {} },
            ],
        };
        const after = {
            items: [
                { id: 'a', values: { title: { nl: 'Concentratie' } } },
                { id: 'c', values: {} },
            ],
        };

        expect(diffValues(cardFields, before, after, context)).toEqual([
            { label: 'Kaart 1 · Titel', language: 'nl', before: 'Focus', after: 'Concentratie' },
            { label: 'Kaart 2', before: '—', after: 'Toegevoegd' },
            { label: 'Kaart', before: 'Verwijderd', after: '1 items' },
        ]);
    });

    it('notices a reordered list', () => {
        const items = [
            { id: 'a', values: {} },
            { id: 'b', values: {} },
        ];

        expect(diffValues(cardFields, { items }, { items: [...items].reverse() }, context)).toEqual([
            { label: 'Kaarten', before: 'Gewijzigd', after: 'Volgorde van de secties gewijzigd' },
        ]);
    });
});
