import { describe, expect, it } from 'vitest';
import { readGlobals } from '@/lib/site/globals';
import { IMAGE, SITE_URL } from '@/lib/site/test-fixtures';
import { buildStructuredData } from './structured-data';

const LOCATION = {
    id: 'l1',
    values: {
        streetAddress: 'Straat 1',
        postalCode: '1000',
        locality: 'Gemeente',
        region: '',
        country: 'BE',
        latitude: 50.85,
        longitude: 4.35,
        mapUrl: 'https://maps.example/1',
        openingHours: 'Mo-Fr 09:00-17:00',
    },
};

const globals = (values: Record<string, unknown>) => readGlobals(values);

describe('buildStructuredData', () => {
    it('renders nothing without an organisation name', () => {
        expect(buildStructuredData(globals({}), SITE_URL)).toBeUndefined();
    });

    it('describes the organisation from the globals and leaves empty fields out', () => {
        const data = buildStructuredData(
            globals({ siteName: 'Voorbeeld', contactEmail: 'info@example.be', logo: IMAGE }),
            SITE_URL,
        );
        expect(data?.['@graph']).toEqual([
            {
                '@type': 'Organization',
                '@id': `${SITE_URL}/#organization`,
                name: 'Voorbeeld',
                url: `${SITE_URL}/`,
                logo: IMAGE.url,
                image: IMAGE.url,
                email: 'info@example.be',
            },
        ]);
    });

    it('adds every location with address, geo, opening hours and sameAs links', () => {
        const data = buildStructuredData(
            globals({
                siteName: 'Voorbeeld',
                organizationType: 'ProfessionalService',
                contactPhone: '+32 1',
                sameAs: [{ id: 's', values: { url: 'https://social.example/voorbeeld' } }],
                locations: [LOCATION],
            }),
            SITE_URL,
        );
        const [organization, location] = data?.['@graph'] ?? [];
        expect(organization).toMatchObject({ sameAs: ['https://social.example/voorbeeld'], telephone: '+32 1' });
        expect(location).toEqual({
            '@type': ['LocalBusiness', 'ProfessionalService'],
            '@id': `${SITE_URL}/#location-1`,
            name: 'Voorbeeld',
            url: `${SITE_URL}/`,
            parentOrganization: { '@id': `${SITE_URL}/#organization` },
            telephone: '+32 1',
            address: {
                '@type': 'PostalAddress',
                streetAddress: 'Straat 1',
                addressLocality: 'Gemeente',
                postalCode: '1000',
                addressCountry: 'BE',
            },
            geo: { '@type': 'GeoCoordinates', latitude: 50.85, longitude: 4.35 },
            openingHours: 'Mo-Fr 09:00-17:00',
            hasMap: 'https://maps.example/1',
            areaServed: 'BE',
        });
    });

    it('uses plain LocalBusiness for the base type and omits geo without coordinates', () => {
        const location = { ...LOCATION, values: { ...LOCATION.values, latitude: undefined } };
        const data = buildStructuredData(
            globals({ siteName: 'V', organizationType: 'LocalBusiness', locations: [location] }),
            SITE_URL,
        );
        expect(data?.['@graph'][1]).toMatchObject({ '@type': 'LocalBusiness' });
        expect(data?.['@graph'][1]).not.toHaveProperty('geo');
    });
});
