import type { PropsWithChildren } from 'react';
import { createContext, use, useMemo } from 'react';
import type { ResolvedPage, SiteResponse } from '@/lib/api/types';
import { readGlobals, type SiteGlobals } from './globals';

/** Set when the site renders a draft inside the admin's preview iframe. */
export type PreviewSettings = {
    token: string;
    adminOrigin: string;
};

type SiteContextValue = {
    site: SiteResponse;
    globals: SiteGlobals;
    /** The page shown; undefined on a 404. */
    page: ResolvedPage | undefined;
    preview: PreviewSettings | undefined;
};

const SiteContext = createContext<SiteContextValue | null>(null);

type SiteProviderProps = PropsWithChildren<{
    site: SiteResponse;
    page?: ResolvedPage;
    preview?: PreviewSettings;
}>;

export const SiteProvider = ({ children, site, page, preview }: SiteProviderProps) => {
    const value = useMemo<SiteContextValue>(
        () => ({ site, globals: readGlobals(site.globals), page, preview }),
        [site, page, preview],
    );

    return <SiteContext value={value}>{children}</SiteContext>;
};

export const useSite = () => {
    const context = use(SiteContext);
    if (!context) {
        throw new Error('useSite must be used inside SiteProvider');
    }

    return context;
};
