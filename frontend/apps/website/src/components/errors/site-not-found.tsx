import { SiteLayout } from '@/components/layout';
import { isSiteData } from '@/lib/site/page-data';
import { type PreviewSettings, SiteProvider } from '@/lib/site/site-context';
import { NotFoundMessage } from './not-found-message';
import { SiteUnavailable } from './site-unavailable';

type SiteNotFoundProps = {
    data?: unknown;
    preview?: PreviewSettings;
};

/** The 404 page: the site chrome in the language of the URL (carried by the not-found error) around the message. */
export const SiteNotFound = ({ data, preview }: SiteNotFoundProps) => {
    if (!isSiteData(data)) {
        return <SiteUnavailable />;
    }

    return (
        <SiteProvider site={data.site} preview={preview}>
            <SiteLayout>
                <NotFoundMessage />
            </SiteLayout>
        </SiteProvider>
    );
};
