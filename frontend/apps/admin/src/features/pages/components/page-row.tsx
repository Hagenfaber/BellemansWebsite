import { Badge } from '@brickhouse/ui/ui/badge';
import { Button } from '@brickhouse/ui/ui/button';
import { Link } from '@tanstack/react-router';
import { CalendarClock, Copy, Home, Newspaper, Pencil } from 'lucide-react';
import { DragHandle, SortableItem } from '@/components/sortable';
import { useAuth } from '@/lib/auth/use-auth';
import { formatDateTime, formatRelative } from '@/lib/format';
import { useMinuteClock } from '@/lib/hooks/use-minute-clock';
import type { PageSummary } from '../types';
import { pagePath } from '../utils/page-paths';
import { asPageStatus, statusVariant } from '../utils/page-status';
import { PAGES_TEXT } from '../utils/pages-text';
import { DeletePageDialog } from './delete-page-dialog';

type PageRowProps = {
    page: PageSummary;
    title: string;
    defaultLanguage: string;
    /** The posts under this page; a blog page links to them. */
    postCount: number;
    redirectTargets: { id: string; title: string }[];
    onDuplicate: () => void;
};

/** A page in the overview: its name and addresses, status, last edit and actions. */
export const PageRow = ({ page, title, defaultLanguage, postCount, redirectTargets, onDuplicate }: PageRowProps) => {
    const { can } = useAuth();
    const now = useMinuteClock();
    const text = PAGES_TEXT.overview;
    const status = asPageStatus(page.status);
    const languages = Object.entries(page.localized);

    return (
        <SortableItem id={page.id}>
            {(handle) => (
                <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-3 shadow-sm">
                    <DragHandle label={title} {...handle} />
                    <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            {page.isHome && <Home className="size-4 text-muted-foreground" aria-label={text.home} />}
                            <Link
                                to="/pages/$pageId"
                                params={{ pageId: page.id }}
                                className="font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {title}
                            </Link>
                            <Badge variant={statusVariant(status)}>{PAGES_TEXT.status[status]}</Badge>
                            {page.scheduledPublishAt && (
                                <Badge variant="outline">
                                    <CalendarClock aria-hidden="true" />
                                    {PAGES_TEXT.status.scheduled(formatDateTime(page.scheduledPublishAt))}
                                </Badge>
                            )}
                            {!page.showInNavigation && <Badge variant="muted">{text.notInMenu}</Badge>}
                            {postCount > 0 && (
                                <Link
                                    to="/blog"
                                    search={{ blog: page.id }}
                                    aria-label={text.postsLabel(title)}
                                    className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-0.5 text-xs font-medium text-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <Newspaper className="size-3" aria-hidden="true" />
                                    {text.posts(postCount)}
                                </Link>
                            )}
                        </div>
                        <p className="flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                            {languages.map(([code, localized]) => (
                                <span key={code} className={localized.published ? undefined : 'line-through'}>
                                    {pagePath(localized.slug, code, defaultLanguage)}
                                </span>
                            ))}
                            <span>{text.updated(formatRelative(page.draftUpdatedAt, now), page.draftUpdatedBy)}</span>
                        </p>
                    </div>
                    <div className="flex items-center gap-1">
                        <Button asChild variant="outline" size="sm">
                            <Link to="/pages/$pageId" params={{ pageId: page.id }} aria-label={text.editLabel(title)}>
                                <Pencil aria-hidden="true" />
                                {text.edit}
                            </Link>
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onDuplicate}
                            aria-label={`${title}: ${text.duplicate}`}
                        >
                            <Copy aria-hidden="true" />
                            <span className="sr-only sm:not-sr-only">{text.duplicate}</span>
                        </Button>
                        {can('deletePages') && !page.isHome && (
                            <DeletePageDialog
                                page={page}
                                title={title}
                                targets={redirectTargets}
                                postCount={postCount}
                            />
                        )}
                    </div>
                </div>
            )}
        </SortableItem>
    );
};
