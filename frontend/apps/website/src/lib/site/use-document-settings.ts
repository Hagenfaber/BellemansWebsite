import { useMatches } from '@tanstack/react-router';
import type { CSSProperties } from 'react';
import { FALLBACK_DOCUMENT_LANGUAGE } from '@/lib/seo/site-constants';
import { type SiteData, siteDataOf } from './page-data';
import { themeStyle } from './theme';

type DocumentSettings = {
    language: string;
    style: CSSProperties | undefined;
};

const settingsOf = (site: SiteData | undefined): DocumentSettings => ({
    language: site?.site.language ?? FALLBACK_DOCUMENT_LANGUAGE,
    style: site ? themeStyle(site.site.globals) : undefined,
});

/** `<html lang>` and the theme's custom properties of the page (or 404 chrome) the current route loaded. */
export const useDocumentSettings = (): DocumentSettings =>
    useMatches({
        select: (matches): DocumentSettings => {
            const match = matches.at(-1);
            return settingsOf(siteDataOf(match?.loaderData) ?? siteDataOf(match?.error));
        },
    });
