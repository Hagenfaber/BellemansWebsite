import { isNotFound } from '@tanstack/react-router';
import { collectFaqEntries, collectListedPosts } from '@/features/sections/utils';
import { buildNotFoundHead, buildPageHead, type HeadTags, withNoIndex } from '@/lib/seo/head';
import { buildTrackingHead } from '@/lib/seo/tracking-head';
import { readGlobals, type SiteGlobals } from '@/lib/site/globals';
import { isSiteData, type PageData, type PreviewLoadResult, type SiteData } from '@/lib/site/page-data';

const EMPTY_HEAD: HeadTags = { meta: [], links: [], scripts: [] };

export const pageHeadOf = (data: PageData): HeadTags =>
    buildPageHead(
        {
            ...data,
            faqEntries: collectFaqEntries(data.page.sections),
            listedPosts: collectListedPosts(data.page.sections),
        },
        readGlobals(data.site.globals),
    );

export const notFoundHeadOf = (data: SiteData): HeadTags => buildNotFoundHead(readGlobals(data.site.globals));

/** Analytics and the search-console verification belong on the live site only, never in a preview. */
const withTracking = (head: HeadTags, globals: SiteGlobals): HeadTags => {
    const tracking = buildTrackingHead(globals);
    return { ...head, meta: [...head.meta, ...tracking.meta], scripts: [...head.scripts, ...tracking.scripts] };
};

/** Head of the public catch-all route: the page, the 404 (with the chrome its error carries), or nothing on a 503. */
export const publicRouteHead = (loaderData: PageData | undefined, error: unknown): HeadTags => {
    if (loaderData) {
        return withTracking(pageHeadOf(loaderData), readGlobals(loaderData.site.globals));
    }

    if (isNotFound(error) && isSiteData(error.data)) {
        return withTracking(notFoundHeadOf(error.data), readGlobals(error.data.site.globals));
    }

    return EMPTY_HEAD;
};

/** Head of the preview: like the live page, but never indexed. */
export const previewRouteHead = (result: PreviewLoadResult | undefined): HeadTags => {
    if (result?.kind === 'page') {
        return withNoIndex(pageHeadOf(result.data));
    }

    if (result?.kind === 'not-found') {
        return notFoundHeadOf(result.data);
    }

    return withNoIndex(EMPTY_HEAD);
};
