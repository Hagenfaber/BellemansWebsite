import { useSiteLanguages } from '@/features/languages/hooks';
import { useGlobalsQuery } from '../api/use-globals-query';
import { type SiteBranding, siteBranding } from '../utils/site-branding';

/** The site's published name and logo (the draft until a first publish), for the admin's header. */
export const useSiteBranding = (): SiteBranding => {
    const { data } = useGlobalsQuery();
    const { defaultLanguage } = useSiteLanguages();
    return siteBranding(data?.published ?? data?.draft, defaultLanguage ?? '');
};
