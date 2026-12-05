import type { ResolvedImage } from '@/lib/api/types';
import { readImage, readList, readNumber, readText, type Values } from '@/lib/content/resolved-values';

/** A practice or shop address for the structured data (globals `locations`). */
export type SiteLocation = {
    streetAddress: string;
    postalCode: string;
    locality: string;
    region: string;
    country: string;
    latitude: number | undefined;
    longitude: number | undefined;
    mapUrl: string;
    openingHours: string;
};

/** The founder or practitioner behind the organisation, for the structured data (globals `person*`). */
export type SitePerson = {
    name: string;
    jobTitle: string;
    description: string;
    image: ResolvedImage | undefined;
    credentials: string[];
    knowsAbout: string[];
};

/**
 * The site-wide fields of section-types.json `globals`, resolved for one language. The colour, font and
 * radius fields of the theme are read by `themeStyle` instead.
 */
export type SiteGlobals = {
    siteName: string;
    organizationType: string;
    organizationDescription: string;
    sameAs: string[];
    locations: SiteLocation[];
    /** Undefined when the site names no person. */
    person: SitePerson | undefined;
    logo: ResolvedImage | undefined;
    favicon: ResolvedImage | undefined;
    patternImage: ResolvedImage | undefined;
    ogLocale: string;
    ogImage: ResolvedImage | undefined;
    googleSiteVerification: string;
    googleAnalyticsId: string;
    menuCloseLabel: string;
    languageSwitcherLabel: string;
    footerTagline: string;
    footerCopyright: string;
    notFoundTitle: string;
    notFoundDescription: string;
    notFoundBackHome: string;
    contactEmail: string;
    contactPhone: string;
    contactLocations: string;
    openingHours: string;
    llmsPagesTitle: string;
    llmsLanguagesTitle: string;
    blogBackLabel: string;
    blogPublishedLabel: string;
    blogByLabel: string;
};

const TEXT_FIELDS = [
    'siteName',
    'organizationType',
    'organizationDescription',
    'ogLocale',
    'googleSiteVerification',
    'googleAnalyticsId',
    'menuCloseLabel',
    'languageSwitcherLabel',
    'footerTagline',
    'footerCopyright',
    'notFoundTitle',
    'notFoundDescription',
    'notFoundBackHome',
    'contactEmail',
    'contactPhone',
    'contactLocations',
    'openingHours',
    'llmsPagesTitle',
    'llmsLanguagesTitle',
    'blogBackLabel',
    'blogPublishedLabel',
    'blogByLabel',
] as const satisfies ReadonlyArray<keyof SiteGlobals>;

const IMAGE_FIELDS = ['logo', 'favicon', 'patternImage', 'ogImage'] as const satisfies ReadonlyArray<keyof SiteGlobals>;

const LOCATION_TEXT_FIELDS = [
    'streetAddress',
    'postalCode',
    'locality',
    'region',
    'country',
    'mapUrl',
    'openingHours',
] as const satisfies ReadonlyArray<keyof SiteLocation>;

type TextGlobals = Record<(typeof TEXT_FIELDS)[number], string>;
type ImageGlobals = Record<(typeof IMAGE_FIELDS)[number], ResolvedImage | undefined>;
type LocationTexts = Record<(typeof LOCATION_TEXT_FIELDS)[number], string>;

const readLocation = (values: Values): SiteLocation => ({
    ...(Object.fromEntries(LOCATION_TEXT_FIELDS.map((name) => [name, readText(values, name)])) as LocationTexts),
    latitude: readNumber(values, 'latitude'),
    longitude: readNumber(values, 'longitude'),
});

/** The texts of one field across the items of a list, empty ones left out. */
const readListTexts = (values: Values, listName: string, fieldName: string): string[] =>
    readList(values, listName)
        .map((item) => readText(item.values, fieldName).trim())
        .filter(Boolean);

/** The globals fields `person` is read from. */
export const PERSON_FIELDS = {
    name: 'personName',
    jobTitle: 'personJobTitle',
    description: 'personDescription',
    image: 'personImage',
    credentials: 'personCredentials',
    knowsAbout: 'personKnowsAbout',
} as const satisfies Record<keyof SitePerson, string>;

const readPerson = (values: Values): SitePerson | undefined => {
    const name = readText(values, PERSON_FIELDS.name).trim();
    if (!name) {
        return undefined;
    }

    return {
        name,
        jobTitle: readText(values, PERSON_FIELDS.jobTitle),
        description: readText(values, PERSON_FIELDS.description),
        image: readImage(values, PERSON_FIELDS.image),
        credentials: readListTexts(values, PERSON_FIELDS.credentials, 'name'),
        knowsAbout: readListTexts(values, PERSON_FIELDS.knowsAbout, 'topic'),
    };
};

export const readGlobals = (values: Values): SiteGlobals => ({
    ...(Object.fromEntries(TEXT_FIELDS.map((name) => [name, readText(values, name)])) as TextGlobals),
    ...(Object.fromEntries(IMAGE_FIELDS.map((name) => [name, readImage(values, name)])) as ImageGlobals),
    sameAs: readListTexts(values, 'sameAs', 'url'),
    locations: readList(values, 'locations').map((item) => readLocation(item.values)),
    person: readPerson(values),
});
