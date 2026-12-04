import { describe, expect, it } from 'vitest';
import { parseFields } from '@/features/content-model/utils';
import { fieldsInGroups, fieldsOutsideGroups, tabGroups } from './field-tabs';

const fields = parseFields([
    { name: 'siteName', kind: 'text', group: 'organization' },
    { name: 'primaryColor', kind: 'color', group: 'theme' },
    { name: 'loose', kind: 'text' },
    { name: 'radius', kind: 'number', group: 'theme', min: 0, max: 24 },
]);

describe('field tabs', () => {
    it('groups in order of first appearance, ungrouped fields under "general"', () => {
        expect(tabGroups(fields).map((tab) => [tab.group, tab.fields.map((field) => field.name)])).toEqual([
            ['organization', ['siteName']],
            ['theme', ['primaryColor', 'radius']],
            ['general', ['loose']],
        ]);
    });

    it('selects and excludes groups for the dedicated screens', () => {
        expect(fieldsInGroups(fields, ['theme']).map((field) => field.name)).toEqual(['primaryColor', 'radius']);
        expect(fieldsOutsideGroups(fields, ['theme', 'organization']).map((field) => field.name)).toEqual(['loose']);
    });

    it('parses min, max and step', () => {
        expect(fields[3]).toMatchObject({ kind: 'number', min: 0, max: 24, step: undefined, translatable: false });
    });
});
