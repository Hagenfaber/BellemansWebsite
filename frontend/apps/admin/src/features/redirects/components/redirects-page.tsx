import { Card, CardContent } from '@brickhouse/ui/ui/card';
import { LoadingBlock, QueryErrorMessage } from '@/components/feedback';
import { PageHeader } from '@/components/layout';
import { useRedirectsQuery } from '../api/use-redirects-query';
import { REDIRECTS_TEXT } from '../utils/redirects-text';
import { AddRedirectDialog } from './add-redirect-dialog';
import { RedirectsOverview } from './redirects-overview';

/**
 * The redirects manager, for content admins only (the route guards it, the API enforces it). "Laatst
 * gebruikt" is measured from when the list was loaded (`dataUpdatedAt`), so a hit that a refetch brings
 * in never reads as in the future, and nothing calls `Date.now()` while rendering.
 */
export const RedirectsPage = () => {
    const { data: redirects, dataUpdatedAt, error, isPending, refetch } = useRedirectsQuery();

    return (
        <>
            <PageHeader title={REDIRECTS_TEXT.heading} description={REDIRECTS_TEXT.intro}>
                <AddRedirectDialog />
            </PageHeader>
            <Card className="py-2">
                <CardContent className="px-2">
                    {isPending && <LoadingBlock rows={3} />}
                    {error && <QueryErrorMessage error={error} message={REDIRECTS_TEXT.loadFailed} onRetry={refetch} />}
                    {redirects && <RedirectsOverview redirects={redirects} now={dataUpdatedAt} />}
                </CardContent>
            </Card>
        </>
    );
};
