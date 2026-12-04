import type { SiteGlobals, SiteLocation } from '@/lib/site/globals';

const SCHEMA_CONTEXT = 'https://schema.org';
const BASE_BUSINESS_TYPE = 'LocalBusiness';

type JsonLdNode = Record<string, unknown>;

const isEmpty = (value: unknown) => value === undefined || value === '' || (Array.isArray(value) && value.length === 0);

/** Drops empty properties, so a field the site leaves blank is simply absent from the JSON-LD. */
const compact = (node: JsonLdNode): JsonLdNode =>
    Object.fromEntries(Object.entries(node).filter(([, value]) => !isEmpty(value)));

/** `LocalBusiness` alone, or together with a more specific type such as `ProfessionalService`. */
const businessType = (type: string) => {
    if (!type || type === BASE_BUSINESS_TYPE) {
        return BASE_BUSINESS_TYPE;
    }

    return [BASE_BUSINESS_TYPE, type];
};

const buildGeo = ({ latitude, longitude }: SiteLocation) => {
    if (latitude === undefined || longitude === undefined) {
        return undefined;
    }

    return { '@type': 'GeoCoordinates', latitude, longitude };
};

const buildAddress = (location: SiteLocation) =>
    compact({
        '@type': 'PostalAddress',
        streetAddress: location.streetAddress,
        addressLocality: location.locality,
        postalCode: location.postalCode,
        addressRegion: location.region,
        addressCountry: location.country,
    });

type LocationContext = { globals: SiteGlobals; siteUrl: string; organizationId: string };

const buildLocation = ({ globals, siteUrl, organizationId }: LocationContext, location: SiteLocation, index: number) =>
    compact({
        '@type': businessType(globals.organizationType),
        '@id': `${siteUrl}/#location-${index + 1}`,
        name: globals.siteName,
        url: `${siteUrl}/`,
        parentOrganization: { '@id': organizationId },
        telephone: globals.contactPhone,
        address: buildAddress(location),
        geo: buildGeo(location),
        openingHours: location.openingHours,
        hasMap: location.mapUrl,
        areaServed: location.country,
    });

/**
 * JSON-LD for the organisation and each of its locations, entirely from the globals. Undefined when the site
 * has no organisation name; empty fields are left out.
 */
export const buildStructuredData = (globals: SiteGlobals, siteUrl: string) => {
    if (!globals.siteName) {
        return undefined;
    }

    const organizationId = `${siteUrl}/#organization`;
    const organization = compact({
        '@type': 'Organization',
        '@id': organizationId,
        name: globals.siteName,
        url: `${siteUrl}/`,
        logo: globals.logo?.url,
        image: globals.logo?.url,
        description: globals.organizationDescription,
        email: globals.contactEmail,
        telephone: globals.contactPhone,
        sameAs: globals.sameAs,
    });
    const context = { globals, siteUrl, organizationId };

    return {
        '@context': SCHEMA_CONTEXT,
        '@graph': [
            organization,
            ...globals.locations.map((location, index) => buildLocation(context, location, index)),
        ],
    };
};
