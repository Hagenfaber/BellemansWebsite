import type { GeoCoordinates, OrganizationLeaf, PersonLeaf, PostalAddress } from 'schema-dts';
import type { SiteGlobals, SiteLocation, SitePerson } from '@/lib/site/globals';
import { compact, idReference, type LocalBusinessNode, type StructuredDataNode, toImageObject } from './json-ld';
import type { StructuredDataIds } from './structured-data-ids';

const BASE_BUSINESS_TYPE = 'LocalBusiness';

/** `LocalBusiness` alone, or together with a more specific type such as `ProfessionalService`. */
const businessType = (type: string): LocalBusinessNode['@type'] => {
    if (!type || type === BASE_BUSINESS_TYPE) {
        return BASE_BUSINESS_TYPE;
    }

    return [BASE_BUSINESS_TYPE, type];
};

const buildGeo = ({ latitude, longitude }: SiteLocation): GeoCoordinates | undefined => {
    if (latitude === undefined || longitude === undefined) {
        return undefined;
    }

    return { '@type': 'GeoCoordinates', latitude, longitude };
};

const buildAddress = (location: SiteLocation): PostalAddress =>
    compact({
        '@type': 'PostalAddress',
        streetAddress: location.streetAddress,
        addressLocality: location.locality,
        postalCode: location.postalCode,
        addressRegion: location.region,
        addressCountry: location.country,
    });

export type OrganizationContext = { globals: SiteGlobals; siteUrl: string; ids: StructuredDataIds };

const buildLocation = ({ globals, siteUrl, ids }: OrganizationContext, location: SiteLocation, index: number) =>
    compact<LocalBusinessNode>({
        '@type': businessType(globals.organizationType),
        '@id': ids.location(index),
        name: globals.siteName,
        url: `${siteUrl}/`,
        parentOrganization: idReference(ids.organization),
        telephone: globals.contactPhone,
        address: buildAddress(location),
        geo: buildGeo(location),
        openingHours: location.openingHours,
        hasMap: location.mapUrl,
        areaServed: location.country,
    });

const buildOrganization = ({ globals, siteUrl, ids }: OrganizationContext): OrganizationLeaf =>
    compact<OrganizationLeaf>({
        '@type': 'Organization',
        '@id': ids.organization,
        name: globals.siteName,
        url: `${siteUrl}/`,
        logo: globals.logo && toImageObject(globals.logo, ids.logo),
        image: globals.logo && idReference(ids.logo),
        description: globals.organizationDescription,
        email: globals.contactEmail,
        telephone: globals.contactPhone,
        sameAs: globals.sameAs,
        founder: globals.person && idReference(ids.person),
    });

/** The person behind the organisation; `worksFor` only when there is an organisation to refer to. */
const buildPerson = (person: SitePerson, ids: StructuredDataIds, hasOrganization: boolean): PersonLeaf =>
    compact<PersonLeaf>({
        '@type': 'Person',
        '@id': ids.person,
        name: person.name,
        jobTitle: person.jobTitle,
        description: person.description,
        image: person.image && toImageObject(person.image, ids.personImage),
        hasCredential: person.credentials.map((name) => ({ '@type': 'EducationalOccupationalCredential', name })),
        knowsAbout: person.knowsAbout,
        worksFor: hasOrganization ? idReference(ids.organization) : undefined,
    });

/**
 * The organisation, each of its locations and its founder, entirely from the globals. No organisation (and so
 * no locations) without an organisation name; no person without a person name. Empty fields are left out.
 */
export const buildOrganizationNodes = (context: OrganizationContext): StructuredDataNode[] => {
    const { globals, ids } = context;
    const hasOrganization = Boolean(globals.siteName);
    const person = globals.person ? [buildPerson(globals.person, ids, hasOrganization)] : [];
    if (!hasOrganization) {
        return person;
    }

    return [
        buildOrganization(context),
        ...globals.locations.map((location, index) => buildLocation(context, location, index)),
        ...person,
    ];
};
