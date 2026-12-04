import type { ContentModel } from '../types';
import { parseContentModel } from './parse-content-model';

/**
 * A small section library for tests, independent of the real section-types.json: every field kind,
 * a list, translatable and raw values.
 */
export const fixtureContentModel = (): ContentModel =>
    parseContentModel({
        version: 1,
        sectionTypes: [
            {
                type: 'hero',
                label: 'Hero',
                description: 'Grote titel met afbeelding.',
                category: 'hero',
                icon: 'image',
                fields: [
                    { name: 'title', kind: 'text', label: 'Titel', required: true, maxLength: 20 },
                    { name: 'body', kind: 'markdown', label: 'Tekst' },
                    { name: 'image', kind: 'image', label: 'Afbeelding', required: true },
                    { name: 'button', kind: 'link', label: 'Knop' },
                    {
                        name: 'layout',
                        kind: 'select',
                        label: 'Opmaak',
                        required: true,
                        options: [
                            { value: 'split', label: 'Naast elkaar' },
                            { value: 'background', label: 'Achtergrond' },
                        ],
                    },
                    { name: 'dark', kind: 'boolean', label: 'Donker', default: true },
                ],
            },
            {
                type: 'cards',
                label: 'Kaarten',
                description: 'Raster met kaarten.',
                category: 'content',
                icon: 'layout-grid',
                fields: [
                    { name: 'heading', kind: 'text', label: 'Kop', default: 'Ons aanbod' },
                    {
                        name: 'items',
                        kind: 'list',
                        label: 'Kaarten',
                        itemLabel: 'Kaart',
                        minItems: 1,
                        maxItems: 3,
                        fields: [
                            {
                                name: 'icon',
                                kind: 'icon',
                                label: 'Icoon',
                                options: ['target', { value: 'zap', label: 'Bliksem' }],
                            },
                            { name: 'title', kind: 'text', label: 'Titel', required: true },
                            { name: 'clip', kind: 'video', label: 'Video' },
                        ],
                    },
                ],
            },
        ],
        globals: {
            fields: [
                { name: 'siteName', kind: 'text', label: 'Naam', required: true },
                { name: 'email', kind: 'text', label: 'E-mail', translatable: false },
            ],
        },
    });

/** A field of the fixture model by section type and name; throws when the fixture lacks it. */
export const fixtureField = (model: ContentModel, type: string, name: string) => {
    const field = model.sectionTypes.find((section) => section.type === type)?.fields.find((f) => f.name === name);
    if (!field) {
        throw new Error(`Fixture has no field ${type}.${name}`);
    }

    return field;
};
