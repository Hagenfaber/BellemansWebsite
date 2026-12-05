import type { components } from '@generated/schema';

type Schemas = components['schemas'];

/** Free-form JSON as the API sends it; the website narrows it per section type and globals field. */
export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };
export type JsonObject = { [key: string]: JsonValue };

export type LanguageResponse = Schemas['LanguageResponse'];
export type NavigationItem = Schemas['NavigationItem'];
export type Alternate = Schemas['Alternate'];
export type SitemapResponse = Schemas['SitemapResponse'];
export type SitemapPage = Schemas['SitemapPage'];
export type ContactRequestBody = Schemas['ContactRequestBody'];
export type FeedResponse = Schemas['FeedResponse'];

/**
 * An image value as the API resolves it (CONTRACT-v2 `ResolvedValue`). The OpenAPI document types image
 * values as free-form JSON, so this shape is the contract's and `toImage` narrows to it.
 */
export type ResolvedImage = {
    mediaId: string;
    url: string;
    srcset: string;
    width: number;
    height: number;
    alt: string;
    focalX: number;
    focalY: number;
};

/* The generated schema types free-form values as an empty record, which server functions cannot serialise. */
export type SiteResponse = Omit<Schemas['SiteResponse'], 'globals'> & { globals: JsonObject };
export type ResolvedSection = Omit<Schemas['ResolvedSection'], 'values'> & { values: JsonObject };
export type PageSeo = Omit<Schemas['PageSeo'], 'ogImage'> & { ogImage?: JsonValue };
/** The blog page a post belongs to. */
export type PostBlog = Schemas['PostBlog'];
export type PageKind = Schemas['PageKind'];

/** A post's own metadata (CONTRACT-v5): the date it shows and is ordered by, its cover and its blog page. */
export type PostView = Omit<Schemas['ResolvedPost'], 'coverImage'> & { coverImage?: JsonValue };

export type ResolvedPage = Omit<Schemas['ResolvedPage'], 'sections' | 'seo' | 'post'> & {
    seo: PageSeo;
    sections: ResolvedSection[];
    /** Set for posts only. */
    post?: PostView | null;
};
export type PageRouteResolution = Omit<Schemas['RouteResolutionPageRouteResolution'], 'page'> & {
    kind?: 'page';
    page: ResolvedPage;
};
export type RedirectRouteResolution = Schemas['RouteResolutionRedirectRouteResolution'];
export type RouteResolution = PageRouteResolution | RedirectRouteResolution;
