/** Escapes text for XML element content and double-quoted attributes (sitemap, RSS). */
export const escapeXml = (value: string) =>
    value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
