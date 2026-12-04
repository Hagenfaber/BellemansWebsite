import { describe, expect, it } from 'vitest';
import { toMailtoHref, toTelephoneHref } from './contact-links';

describe('toMailtoHref', () => {
    it('builds a mailto: link', () => {
        expect(toMailtoHref(' jan.peeters@example.be ')).toBe('mailto:jan.peeters@example.be');
    });
});

describe('toTelephoneHref', () => {
    it('keeps only the digits of a number typed with separators', () => {
        expect(toTelephoneHref('0470 12 34 56')).toBe('tel:0470123456');
        expect(toTelephoneHref('0470/12.34.56')).toBe('tel:0470123456');
        expect(toTelephoneHref('0470-12-34-56')).toBe('tel:0470123456');
    });

    it('keeps a leading plus and drops the (0) after the country code', () => {
        expect(toTelephoneHref('+32 (0)470 12 34 56')).toBe('tel:+32470123456');
        expect(toTelephoneHref('+32 470 12 34 56')).toBe('tel:+32470123456');
    });

    it('drops a plus that is not at the start', () => {
        expect(toTelephoneHref('0470 + 12 34 56')).toBe('tel:0470123456');
    });
});
