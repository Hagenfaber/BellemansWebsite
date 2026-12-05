import { Badge } from '@brickhouse/ui/ui/badge';
import { Button } from '@brickhouse/ui/ui/button';
import { TableCell, TableRow } from '@brickhouse/ui/ui/table';
import { Link } from '@tanstack/react-router';
import { CalendarClock, Pencil } from 'lucide-react';
import { DeletePageDialog } from '@/features/pages/components';
import type { PageSummary } from '@/features/pages/types';
import { asPageStatus, PAGES_TEXT, pathInLanguage, statusVariant } from '@/features/pages/utils';
import { useAuth } from '@/lib/auth/use-auth';
import { formatCalendarDate, formatDateTime } from '@/lib/format';
import { BLOG_TEXT } from '../utils/blog-text';
import type { PostRowData } from '../utils/post-rows';

type PostRowProps = {
    row: PostRowData;
    pages: readonly PageSummary[];
    defaultLanguage: string;
    /** Every other page and post, as redirect targets when the post is deleted. */
    redirectTargets: { id: string; title: string }[];
};

/** A post in the blog list: title, blog page, date, status, its addresses and actions. */
export const PostRow = ({ row, pages, defaultLanguage, redirectTargets }: PostRowProps) => {
    const { can } = useAuth();
    const { post, title, blogTitle } = row;
    const status = asPageStatus(post.status);
    const text = BLOG_TEXT.table;
    const date = post.post?.date;

    return (
        <TableRow>
            <th scope="row" className="px-3 py-2.5 text-left align-middle font-normal">
                <Link
                    to="/pages/$pageId"
                    params={{ pageId: post.id }}
                    className="font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    {title}
                </Link>
            </th>
            <TableCell>
                {post.parentId && blogTitle ? (
                    <Link
                        to="/blog"
                        search={{ blog: post.parentId }}
                        className="hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {blogTitle}
                    </Link>
                ) : (
                    <span className="text-muted-foreground">{PAGES_TEXT.post.unknownBlogPage}</span>
                )}
            </TableCell>
            <TableCell className="whitespace-nowrap">
                {date ? (
                    <time dateTime={date}>{formatCalendarDate(date)}</time>
                ) : (
                    <span className="text-muted-foreground">{text.noDate}</span>
                )}
            </TableCell>
            <TableCell>
                <div className="flex flex-wrap gap-1">
                    <Badge variant={statusVariant(status)}>{PAGES_TEXT.status[status]}</Badge>
                    {post.scheduledPublishAt && (
                        <Badge variant="outline">
                            <CalendarClock aria-hidden="true" />
                            {PAGES_TEXT.status.scheduled(formatDateTime(post.scheduledPublishAt))}
                        </Badge>
                    )}
                </div>
            </TableCell>
            <TableCell>
                <ul className="grid gap-0.5 text-xs text-muted-foreground">
                    {Object.entries(post.localized).map(([code, localized]) => (
                        <li key={code} className={localized.published ? undefined : 'line-through'}>
                            {pathInLanguage(pages, post.id, code, defaultLanguage)}
                        </li>
                    ))}
                </ul>
            </TableCell>
            <TableCell>
                <div className="flex justify-end gap-1 whitespace-nowrap">
                    <Button asChild variant="outline" size="sm">
                        <Link
                            to="/pages/$pageId"
                            params={{ pageId: post.id }}
                            aria-label={PAGES_TEXT.overview.editLabel(title)}
                        >
                            <Pencil aria-hidden="true" />
                            {PAGES_TEXT.overview.edit}
                        </Link>
                    </Button>
                    {can('deletePages') && <DeletePageDialog page={post} title={title} targets={redirectTargets} />}
                </div>
            </TableCell>
        </TableRow>
    );
};
