import { Badge } from '@brickhouse/ui/ui/badge';
import { Button } from '@brickhouse/ui/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@brickhouse/ui/ui/card';
import { Link } from '@tanstack/react-router';
import { LoadingBlock, QueryErrorMessage } from '@/components/feedback';
import { useSiteLanguages } from '@/features/languages/hooks';
import { usePagesQuery } from '@/features/pages/api';
import { asPageStatus, PAGES_TEXT, pageTitle, statusVariant } from '@/features/pages/utils';
import { DASHBOARD_TEXT } from '../utils/dashboard-text';
import { byAttention, countByStatus } from '../utils/page-status-counts';

const SHOWN = 8;

/** The pages that need attention first (changed, drafts), with their status, linking to the builder. */
export const PageStatusCard = () => {
    const { data, error, isPending, refetch } = usePagesQuery();
    const { defaultLanguage } = useSiteLanguages();
    const text = DASHBOARD_TEXT.pages;
    const pages = (data ?? []).map((page) => ({ ...page, status: asPageStatus(page.status) }));

    return (
        <Card>
            <CardHeader>
                <CardTitle asChild>
                    <h2>{text.heading}</h2>
                </CardTitle>
                <CardDescription>{text.description}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
                {isPending && <LoadingBlock rows={3} />}
                {error && <QueryErrorMessage error={error} message={text.loadFailed} onRetry={() => void refetch()} />}
                <p className="flex flex-wrap gap-2">
                    {countByStatus(pages).map(({ status, count }) => (
                        <Badge key={status} variant={statusVariant(status)}>
                            {text.count(count, PAGES_TEXT.status[status])}
                        </Badge>
                    ))}
                </p>
                <ul className="grid gap-1">
                    {byAttention(pages)
                        .slice(0, SHOWN)
                        .map((page) => {
                            const title = pageTitle(page, defaultLanguage ?? '');
                            return (
                                <li
                                    key={page.id}
                                    className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 hover:bg-muted"
                                >
                                    <Link
                                        to="/pages/$pageId"
                                        params={{ pageId: page.id }}
                                        aria-label={text.edit(title)}
                                        className="truncate text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        {title}
                                    </Link>
                                    <Badge variant={statusVariant(page.status)}>{PAGES_TEXT.status[page.status]}</Badge>
                                </li>
                            );
                        })}
                </ul>
            </CardContent>
            <CardFooter>
                <Button asChild variant="outline" size="sm">
                    <Link to="/pages">{text.all}</Link>
                </Button>
            </CardFooter>
        </Card>
    );
};
