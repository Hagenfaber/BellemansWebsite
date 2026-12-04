import { toAbsoluteUrl } from '@/lib/site/paths';

export const SITEMAP_PATH = '/sitemap.xml';

/** The draft preview route; it also sends noindex, this keeps crawlers from fetching it at all. */
export const PREVIEW_PATH = '/preview';

export const buildRobotsTxt = (siteUrl: string): string =>
    [
        'User-agent: *',
        'Allow: /',
        `Disallow: ${PREVIEW_PATH}`,
        '',
        `Sitemap: ${toAbsoluteUrl(siteUrl, SITEMAP_PATH)}`,
        '',
    ].join('\n');
