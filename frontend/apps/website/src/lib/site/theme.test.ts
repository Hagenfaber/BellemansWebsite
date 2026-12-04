import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { FONT_STACKS, themeStyle } from './theme';

const MODEL_PATH = '../../../../../../backend/Brickhouse.Domain/ContentModel/section-types.json';
type Field = { name: string; options?: Array<{ value: string }> };
const globals: Field[] = JSON.parse(readFileSync(fileURLToPath(new URL(MODEL_PATH, import.meta.url)), 'utf-8')).globals
    .fields;

describe('themeStyle', () => {
    it('turns the theme globals into custom properties', () => {
        expect(
            themeStyle({
                primaryColor: '#264038',
                accentColor: '#7DF7B5',
                accentHoverColor: '#FCF2CF',
                surfaceColor: '#E7EFED',
                textColor: '#264038',
                mutedColor: '#BDC5C3',
                headingFont: 'lora',
                bodyFont: 'inter',
                radius: 8,
            }),
        ).toEqual({
            '--site-primary': '#264038',
            '--site-accent': '#7DF7B5',
            '--site-accent-hover': '#FCF2CF',
            '--site-surface': '#E7EFED',
            '--site-text': '#264038',
            '--site-muted': '#BDC5C3',
            '--site-font-heading': FONT_STACKS.lora,
            '--site-font-body': FONT_STACKS.inter,
            '--radius': '8px',
        });
    });

    it('leaves out anything that is not a #rrggbb colour, so CSS cannot be injected', () => {
        const style = themeStyle({
            primaryColor: 'red; background: url(x)',
            accentColor: '#7DF7B5"',
            surfaceColor: '#abc',
            textColor: 42,
        });
        expect(Object.keys(style).filter((key) => key.endsWith('primary') || key.endsWith('accent'))).toEqual([]);
        expect(style).not.toHaveProperty('--site-surface');
        expect(style).not.toHaveProperty('--site-text');
    });

    it('falls back to the system font for unknown fonts and clamps the radius', () => {
        const style = themeStyle({ headingFont: 'comic-sans', radius: 99 });
        expect(style['--site-font-heading']).toBe(FONT_STACKS['system-sans']);
        expect(style['--radius']).toBe('24px');
        expect(themeStyle({ radius: -3 })['--radius']).toBe('0px');
        expect(themeStyle({})).not.toHaveProperty('--radius');
    });

    it('offers exactly the fonts the schema lists', () => {
        const fontField = globals.find((field) => field.name === 'headingFont');
        expect(fontField?.options?.map((option) => option.value).sort()).toEqual(Object.keys(FONT_STACKS).sort());
    });
});
