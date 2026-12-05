/**
 * The `@id` of every node in the JSON-LD graph. Site-wide nodes hang off the site origin, so every page (and
 * every language) refers to the same organisation, website and person; page nodes hang off the page's URL.
 */
export type StructuredDataIds = ReturnType<typeof structuredDataIds>;

const blogPostingId = (postUrl: string) => `${postUrl}#blogposting`;

export const structuredDataIds = (siteUrl: string, pageUrl: string) => ({
    organization: `${siteUrl}/#organization`,
    logo: `${siteUrl}/#logo`,
    website: `${siteUrl}/#website`,
    person: `${siteUrl}/#person`,
    personImage: `${siteUrl}/#person-image`,
    location: (index: number) => `${siteUrl}/#location-${index + 1}`,
    webPage: `${pageUrl}#webpage`,
    breadcrumb: `${pageUrl}#breadcrumb`,
    primaryImage: `${pageUrl}#primaryimage`,
    blogPosting: blogPostingId(pageUrl),
    /** A blog hangs off its blog page's URL; posts refer to it from their own pages. */
    blog: (blogUrl: string) => `${blogUrl}#blog`,
    /** A post listed on another page (the blog page) is referred to by the id its own page gives it. */
    blogPostingOf: blogPostingId,
});
