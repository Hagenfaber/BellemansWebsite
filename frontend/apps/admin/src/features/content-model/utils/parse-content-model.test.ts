import { describe, expect, it } from 'vitest';
import { fixtureContentModel } from './fixture-content-model';
import { ContentModelError, parseContentModel } from './parse-content-model';
import { groupSectionTypes, matchesSectionSearch } from './section-types';

describe('parseContentModel', () => {
    const model = fixtureContentModel();
    const hero = model.sectionTypes[0];
    const field = (name: string) => hero?.fields.find((candidate) => candidate.name === name);

    it('resolves translatable from the kind when the schema is silent', () => {
        expect(field('title')?.translatable).toBe(true);
        expect(field('image')?.translatable).toBe(true);
        expect(field('layout')?.translatable).toBe(false);
        expect(field('dark')?.translatable).toBe(false);
        expect(model.globals.fields.find((f) => f.name === 'email')?.translatable).toBe(false);
    });

    it('caps text limits at the kind limit and fills in the default', () => {
        expect(field('title')?.maxLength).toBe(20);
        expect(field('body')?.maxLength).toBe(20_000);
        expect(
            parseContentModel({ sectionTypes: [{ type: 't', fields: [{ name: 'a', kind: 'text', maxLength: 9999 }] }] })
                .sectionTypes[0]?.fields[0]?.maxLength,
        ).toBe(500);
    });

    it('accepts options as strings or { value, label }', () => {
        const icon = model.sectionTypes[1]?.fields[1]?.fields[0];

        expect(icon?.options).toEqual([
            { value: 'target', label: 'target' },
            { value: 'zap', label: 'Bliksem' },
        ]);
    });

    it('skips unknown field kinds and lists nested in lists, keeping the rest', () => {
        const parsed = parseContentModel({
            sectionTypes: [
                {
                    type: 'x',
                    fields: [
                        { name: 'ok', kind: 'text' },
                        { name: 'map', kind: 'geo' },
                        {
                            name: 'outer',
                            kind: 'list',
                            fields: [
                                { name: 'inner', kind: 'list' },
                                { name: 'a', kind: 'text' },
                            ],
                        },
                    ],
                },
            ],
        });

        const fields = parsed.sectionTypes[0]?.fields ?? [];
        expect(fields.map((f) => f.name)).toEqual(['ok', 'outer']);
        expect(fields[1]?.fields.map((f) => f.name)).toEqual(['a']);
    });

    it('reads SEO roles and the analysis exclusion, dropping unknown roles', () => {
        const parsed = parseContentModel({
            sectionTypes: [
                {
                    type: 'x',
                    excludeFromSeoAnalysis: true,
                    fields: [
                        { name: 'title', kind: 'text', seoRole: 'h1' },
                        { name: 'note', kind: 'text', seoRole: 'ignore' },
                        { name: 'odd', kind: 'text', seoRole: 'h7' },
                    ],
                },
                { type: 'y' },
            ],
        });

        expect(parsed.sectionTypes.map((type) => type.excludeFromSeoAnalysis)).toEqual([true, false]);
        expect(parsed.sectionTypes[0]?.fields.map((field) => field.seoRole)).toEqual(['h1', 'ignore', undefined]);
    });

    it('defaults an unknown category to content and refuses a document without section types', () => {
        expect(parseContentModel({ sectionTypes: [{ type: 'x', category: 'odd' }] }).sectionTypes[0]?.category).toBe(
            'content',
        );
        expect(() => parseContentModel({ globals: {} })).toThrow(ContentModelError);
    });
});

describe('section picker helpers', () => {
    const model = fixtureContentModel();

    it('groups by category in the documented order', () => {
        expect(groupSectionTypes(model.sectionTypes).map((group) => group.category)).toEqual(['hero', 'content']);
    });

    it('searches label and description without case or accents', () => {
        const [hero, cards] = model.sectionTypes;

        expect(hero && matchesSectionSearch(hero, 'AFBEELDING')).toBe(true);
        expect(cards && matchesSectionSearch(cards, 'afbéelding')).toBe(false);
        expect(cards && matchesSectionSearch(cards, '  ')).toBe(true);
    });
});
