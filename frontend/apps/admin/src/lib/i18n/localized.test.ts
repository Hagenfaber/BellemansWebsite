import { describe, expect, it } from 'vitest';
import { localized } from './localized';
import { readUiLocale, type UiLocale } from './ui-locale';

const memory = (value: string | null) => ({ getItem: () => value, setItem: () => undefined });

describe('readUiLocale', () => {
    it('uses the stored choice when it is a known UI language, else Dutch', () => {
        expect(readUiLocale(memory('en'))).toBe('en');
        expect(readUiLocale(memory('fr'))).toBe('nl');
        expect(readUiLocale(memory(null))).toBe('nl');
        expect(readUiLocale(undefined)).toBe('nl');
    });
});

describe('localized', () => {
    const dictionaries = {
        nl: { heading: "Pagina's", count: (n: number) => `${n} pagina's`, nested: { save: 'Opslaan' } },
        en: { heading: 'Pages', count: (n: number) => `${n} pages`, nested: { save: 'Save' } },
    };

    it('reads the current language, nested objects and functions included', () => {
        let locale: UiLocale = 'nl';
        const text = localized(dictionaries, () => locale);
        expect(text.heading).toBe("Pagina's");
        expect(text.nested.save).toBe('Opslaan');

        locale = 'en';
        expect(text.count(2)).toBe('2 pages');
        expect(Object.keys(text)).toEqual(['heading', 'count', 'nested']);
    });

    it('defaults to Dutch outside a browser', () => {
        expect(localized(dictionaries).heading).toBe("Pagina's");
    });
});
