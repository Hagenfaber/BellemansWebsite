/**
 * A page's path on the website: the default language has no prefix (`/over`, `/` for home), every
 * other language has its code (`/en/over`, `/en`).
 */
export const pagePath = (slug: string, language: string, defaultLanguage: string): string => {
    const prefix = language === defaultLanguage ? '' : `/${language}`;
    if (slug === '') {
        return prefix || '/';
    }

    return `${prefix}/${slug}`;
};

/** The public URL of a path, e.g. for the Google snippet: `https://www.example.com/en/over`. */
export const absoluteUrl = (siteUrl: string, path: string): string => `${siteUrl.replace(/\/+$/, '')}${path}`;

/** "www.example.com › en › over", the way Google shows a URL. */
export const breadcrumbUrl = (siteUrl: string, path: string): string => {
    const host = siteUrl.replace(/^https?:\/\//, '').replace(/\/+$/, '');
    const segments = path.split('/').filter(Boolean);
    return [host, ...segments].join(' › ');
};
