import { SiteNotFound, SiteUnavailable } from '@/components/errors';
import { PageView } from '@/features/page/components';
import type { PreviewLoadResult } from '@/lib/site/page-data';
import { usePreviewBridge } from '../hooks/use-preview-bridge';
import { PreviewExpired } from './preview-expired';

type PreviewPageProps = {
    result: PreviewLoadResult;
};

/** A draft page inside the admin's iframe, with click-to-edit markers and the postMessage bridge. */
export const PreviewPage = ({ result }: PreviewPageProps) => {
    const settings = { token: result.token, adminOrigin: result.adminOrigin };
    const hasData = result.kind === 'page' || result.kind === 'not-found';
    usePreviewBridge({
        ...settings,
        path: result.path,
        defaultLanguage: hasData ? result.data.site.defaultLanguage : undefined,
        alternates: result.kind === 'page' ? result.data.page.alternates : [],
    });

    switch (result.kind) {
        case 'page':
            return <PageView data={result.data} preview={settings} />;
        case 'not-found':
            return <SiteNotFound data={result.data} preview={settings} />;
        case 'unauthorized':
            return <PreviewExpired />;
        case 'unavailable':
            return <SiteUnavailable />;
        default:
            return result satisfies never;
    }
};
