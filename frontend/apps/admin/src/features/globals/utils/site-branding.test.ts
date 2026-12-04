import { describe, expect, it } from 'vitest';
import { siteBranding } from './site-branding';

describe('siteBranding', () => {
    it('reads the name in the default language and the logo media id', () => {
        const document = {
            values: { siteName: { nl: ' Mijn site ', en: 'My site' }, logo: { nl: { mediaId: 'm1', alt: 'Logo' } } },
        };

        expect(siteBranding(document, 'nl')).toEqual({ name: 'Mijn site', logoMediaId: 'm1' });
        expect(siteBranding(document, 'en').name).toBe('My site');
    });

    it('accepts a logo that is not translatable, and falls back to any language for the name', () => {
        expect(
            siteBranding({ values: { siteName: { en: 'Only English' }, logo: { mediaId: 'm2', alt: '' } } }, 'nl'),
        ).toEqual({
            name: 'Only English',
            logoMediaId: 'm2',
        });
    });

    it('is empty without globals or values', () => {
        expect(siteBranding(null, 'nl')).toEqual({});
        expect(siteBranding({ values: { siteName: { nl: '  ' } } }, 'nl')).toEqual({
            name: undefined,
            logoMediaId: undefined,
        });
    });
});
