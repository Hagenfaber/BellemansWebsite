import { createFileRoute } from '@tanstack/react-router';
import { SiteNotFound, SiteUnavailable } from '@/components/errors';
import { PageView } from '@/features/page/components';
import { publicRouteHead } from '@/features/page/utils';
import { loadPage } from '@/lib/api/page-data';

/** Every public URL: the API resolves it to a page, a redirect or a 404 (CONTRACT-v2 routing rules). */
export const Route = createFileRoute('/$')({
    loader: ({ location }) => loadPage({ pathname: location.pathname, searchStr: location.searchStr }),
    head: ({ loaderData, match }) => publicRouteHead(loaderData, match.error),
    component: PublicPage,
    notFoundComponent: SiteNotFound,
    errorComponent: SiteUnavailable,
});

function PublicPage() {
    return <PageView data={Route.useLoaderData()} />;
}
