import { describe, expect, it } from 'vitest';
import { parseFields } from '@/features/content-model/utils';
import { diffGlobals, validateGlobals } from './globals-document';
import { screenFields } from './globals-screens';
import { siteBranding } from './site-branding';

const fields = parseFields([
    { name: 'primaryColor', kind: 'color', label: 'Hoofdkleur', group: 'theme', required: true },
    { name: 'radius', kind: 'number', label: 'Hoeken', group: 'theme', min: 0, max: 24 },
    { name: 'siteName', kind: 'text', label: 'Naam', group: 'organization', required: true },
    { name: 'contactEmail', kind: 'text', label: 'E-mail', group: 'contact', translatable: false },
    { name: 'footerTagline', kind: 'text', label: 'Slogan', group: 'footer' },
    { name: 'googleAnalyticsId', kind: 'text', label: 'GA4', group: 'analytics', translatable: false },
]);

const names = (list: { name: string }[]) => list.map((field) => field.name);

describe('globals screens', () => {
    it('splits the globals over the theme, organisation and texts screens by group', () => {
        expect(names(screenFields(fields, 'theme'))).toEqual(['primaryColor', 'radius']);
        expect(names(screenFields(fields, 'organization'))).toEqual(['siteName', 'contactEmail']);
        expect(names(screenFields(fields, 'texts'))).toEqual(['footerTagline', 'googleAnalyticsId']);
    });

    it('puts everything on the texts screen when the schema has no groups', () => {
        const flat = parseFields([{ name: 'a', kind: 'text' }]);

        expect(names(screenFields(flat, 'texts'))).toEqual(['a']);
        expect(screenFields(flat, 'theme')).toEqual([]);
    });
});

describe('globals documents', () => {
    it('validates colours and number ranges with the values path', () => {
        const issues = validateGlobals(
            fields,
            { values: { primaryColor: 'groen', radius: 30, siteName: { nl: 'Site' } } },
            'nl',
        );

        expect(issues.map((issue) => `${issue.code}@${issue.path}`)).toEqual([
            'invalidColor@values.primaryColor',
            'number.outOfRange@values.radius',
        ]);
    });

    it('diffs readable, in the globals scope', () => {
        const changes = diffGlobals(
            fields,
            { values: { primaryColor: '#0f766e' } },
            { values: { primaryColor: '#1e293b' } },
            {
                pageLabel: () => undefined,
                languages: ['nl'],
            },
        );

        expect(changes).toEqual([
            { scope: 'Algemene teksten', label: 'Hoofdkleur', before: '#0f766e', after: '#1e293b' },
        ]);
    });

    it('reads the branding the header shows', () => {
        expect(siteBranding({ values: { siteName: { nl: 'Site' } } }, 'nl').name).toBe('Site');
    });
});
