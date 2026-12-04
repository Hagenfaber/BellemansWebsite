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

export const readGlobals = (values: Values): SiteGlobals => ({
    ...(Object.fromEntries(TEXT_FIELDS.map((name) => [name, readText(values, name)])) as TextGlobals),
    ...(Object.fromEntries(IMAGE_FIELDS.map((name) => [name, readImage(values, name)])) as ImageGlobals),
    sameAs: readList(values, 'sameAs')
        .map((item) => readText(item.values, 'url'))
        .filter(Boolean),
    locations: readList(values, 'locations').map((item) => readLocation(item.values)),
});
