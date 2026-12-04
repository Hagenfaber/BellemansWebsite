import { createFileRoute } from '@tanstack/react-router';
import { previewRouteHead } from '@/features/page/utils';
import { PreviewPage } from '@/features/preview/components';
import { loadPreview } from '@/lib/api/page-data';
import { previewResponseHeaders } from '@/lib/preview/preview-protocol';
import { isSitePath } from '@/lib/site/paths';

const ROOT_PATH = '/';
/** Without a known admin origin nobody may frame the preview. */
const NO_FRAME_ANCESTORS = "'none'";

const parsePreviewSearch = (search: Record<string, unknown>) => ({
    token: typeof search.token === 'string' ? search.token : '',
    path: isSitePath(search.path) ? search.path : ROOT_PATH,
});

/** Draft preview for the admin's iframe: `/preview?token=…&path=/over` (CONTRACT-v2). */
export const Route = createFileRoute('/preview')({
    validateSearch: parsePreviewSearch,
    loaderDeps: ({ search }) => search,
    loader: ({ deps }) => loadPreview(deps),
    headers: ({ loaderData }) => previewResponseHeaders(loaderData?.adminOrigin ?? NO_FRAME_ANCESTORS),
    head: ({ loaderData }) => previewRouteHead(loaderData),
    component: PreviewRoute,
});

function PreviewRoute() {
    return <PreviewPage result={Route.useLoaderData()} />;
}
