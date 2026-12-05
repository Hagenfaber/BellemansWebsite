import type { LanguageResponse, ResolvedImage, ResolvedPage, SiteResponse } from '@/lib/api/types';
import type { PageData } from './page-data';

export const DUTCH: LanguageResponse = { code: 'nl', name: 'Nederlands', isDefault: true };
export const ENGLISH: LanguageResponse = { code: 'en', name: 'English', isDefault: false };
export const LANGUAGES: readonly LanguageResponse[] = [DUTCH, ENGLISH];
export const SITE_URL = 'https://www.example.be';

export const IMAGE: ResolvedImage = {
    mediaId: '11111111-1111-4111-8111-111111111111',
    url: 'https://media.example/images/1/1280.webp',
    srcset: 'https://media.example/images/1/640.webp 640w, https://media.example/images/1/1280.webp 1280w',
    width: 1366,
    height: 2048,
    alt: 'lopende dames',
    focalX: 0.25,
    focalY: 0.75,
};

export const GLOBALS = {
    siteName: 'Voorbeeld',
    organizationType: 'LocalBusiness',
    organizationDescription: 'Een voorbeeldorganisatie',
    ogLocale: 'nl_BE',
    contactEmail: 'info@example.be',
    contactPhone: '+32 400 00 00 00',
    notFoundTitle: 'Pagina niet gevonden',
    googleAnalyticsId: 'G-TEST12345',
    googleSiteVerification: '',
    llmsPagesTitle: "Pagina's",
    llmsLanguagesTitle: 'Talen',
};

export const buildSite = (language = 'nl', languages: readonly LanguageResponse[] = LANGUAGES): SiteResponse => ({
    language,
    defaultLanguage: 'nl',
    languages: [...languages],
    globals: { ...GLOBALS },
    navigation: [{ pageId: '22222222-2222-4222-8222-222222222222', label: 'Over', href: '/over' }],
});

export const buildPage = (overrides: Partial<ResolvedPage> = {}): ResolvedPage => ({
    id: '33333333-3333-4333-8333-333333333333',
    isHome: false,
    kind: 'page',
    language: 'nl',
    path: '/over',
    seo: { title: 'Voorbeeld - Over', description: 'Over ons', noIndex: false, ogImage: null },
    alternates: [
        { language: 'nl', href: '/over' },
        { language: 'en', href: '/en/over' },
    ],
    sections: [],
    dateModified: '2026-12-01T09:00:00Z',
    ...overrides,
});

export const buildPageData = (page: Partial<ResolvedPage> = {}, language = 'nl'): PageData => ({
    site: buildSite(language),
    siteUrl: SITE_URL,
    page: buildPage({ language, ...page }),
});
