import type { LanguageResponse } from '@/lib/api/types';
import type { SiteGlobals } from '@/lib/site/globals';
import { languageHomePath, toAbsoluteUrl } from '@/lib/site/paths';

/** One indexable page in the default language with its SEO texts. */
export type LlmsPage = { path: string; title: string; description: string };

type LlmsOptions = {
    siteUrl: string;
    defaultLanguage: string;
    languages: readonly LanguageResponse[];
    globals: Pick<SiteGlobals, 'siteName' | 'organizationDescription' | 'llmsPagesTitle' | 'llmsLanguagesTitle'>;
    pages: readonly LlmsPage[];
};

const pageLine = (siteUrl: string, page: LlmsPage) => {
    const line = `- [${page.title}](${toAbsoluteUrl(siteUrl, page.path)})`;
    return page.description ? `${line}: ${page.description}` : line;
};

/** A Markdown summary of the site for generative-engine discovery (https://llmstxt.org). */
export const buildLlmsTxt = ({ siteUrl, defaultLanguage, languages, globals, pages }: LlmsOptions): string =>
    [
        `# ${globals.siteName}`,
        '',
        `> ${globals.organizationDescription}`,
        '',
        `## ${globals.llmsPagesTitle}`,
        '',
        ...pages.map((page) => pageLine(siteUrl, page)),
        '',
        `## ${globals.llmsLanguagesTitle}`,
        '',
        ...languages.map(
            (language) =>
                `- [${language.name}](${toAbsoluteUrl(siteUrl, languageHomePath(language.code, defaultLanguage))})`,
        ),
        '',
    ].join('\n');
