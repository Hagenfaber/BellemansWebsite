import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { findSectionIcon, SECTION_ICONS } from './section-icons';

const MODEL_PATH = '../../../../../../../backend/Brickhouse.Domain/ContentModel/section-types.json';
type Field = { kind: string; options?: Array<{ value: string }>; fields?: Field[] };
const model: { sectionTypes: Array<{ fields: Field[] }> } = JSON.parse(
    readFileSync(fileURLToPath(new URL(MODEL_PATH, import.meta.url)), 'utf-8'),
);

const iconOptions = (fields: Field[]): string[] =>
    fields.flatMap((field) => [
        ...(field.kind === 'icon' ? (field.options ?? []).map((option) => option.value) : []),
        ...iconOptions(field.fields ?? []),
    ]);

describe('SECTION_ICONS', () => {
    it('has a component for every icon the schema offers', () => {
        const offered = new Set(model.sectionTypes.flatMap((section) => iconOptions(section.fields)));
        expect([...offered].filter((name) => !findSectionIcon(name))).toEqual([]);
        expect(Object.keys(SECTION_ICONS).sort()).toEqual([...offered].sort());
    });

    it('has no component for unknown names', () => {
        expect(findSectionIcon('not-an-icon')).toBeUndefined();
    });
});
