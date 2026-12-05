import { Table, TableBody, TableCaption, TableHead, TableHeader, TableRow } from '@brickhouse/ui/ui/table';
import type { PageSummary } from '@/features/pages/types';
import { pageTitle } from '@/features/pages/utils';
import { BLOG_TEXT } from '../utils/blog-text';
import type { PostRowData } from '../utils/post-rows';
import { PostRow } from './post-row';

type PostsTableProps = {
    rows: PostRowData[];
    /** Every page and post: blog paths and redirect targets. */
    pages: readonly PageSummary[];
    defaultLanguage: string;
};

export const PostsTable = ({ rows, pages, defaultLanguage }: PostsTableProps) => {
    const text = BLOG_TEXT.table;
    const targets = pages.map((page) => ({ id: page.id, title: pageTitle(page, defaultLanguage) }));

    return (
        <Table>
            <TableCaption className="sr-only">{text.caption}</TableCaption>
            <TableHeader>
                <TableRow>
                    <TableHead scope="col">{text.title}</TableHead>
                    <TableHead scope="col">{text.blog}</TableHead>
                    <TableHead scope="col">{text.date}</TableHead>
                    <TableHead scope="col">{text.status}</TableHead>
                    <TableHead scope="col">{text.languages}</TableHead>
                    <TableHead scope="col" className="text-right">
                        {text.actions}
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {rows.map((row) => (
                    <PostRow
                        key={row.post.id}
                        row={row}
                        pages={pages}
                        defaultLanguage={defaultLanguage}
                        redirectTargets={targets.filter((target) => target.id !== row.post.id)}
                    />
                ))}
            </TableBody>
        </Table>
    );
};
