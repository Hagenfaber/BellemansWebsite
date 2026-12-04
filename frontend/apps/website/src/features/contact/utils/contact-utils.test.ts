import { describe, expect, it } from 'vitest';
import { toMailtoHref, toTelephoneHref } from './contact-links';

describe('contact links', () => {
    it('builds a tel: link without the spaces of the displayed number', () => {
        expect(toTelephoneHref('+32 494 82 18 17')).toBe('tel:+32494821817');
    });

    it('builds a mailto: link', () => {
        expect(toMailtoHref('info@example.be')).toBe('mailto:info@example.be');
    });
});
