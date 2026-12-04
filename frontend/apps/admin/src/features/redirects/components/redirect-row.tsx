import { TableCell, TableRow } from '@brickhouse/ui/ui/table';
import { ArrowRight } from 'lucide-react';
import { formatDate, formatDateTime, formatRelative } from '@/lib/format';
import type { Redirect } from '../types';
import { REDIRECTS_TEXT } from '../utils/redirects-text';
import { DeleteRedirectDialog } from './delete-redirect-dialog';
import { EditRedirectDialog } from './edit-redirect-dialog';
import { RedirectBadges } from './redirect-badges';

type RedirectRowProps = {
    redirect: Redirect;
    /** The moment relative times are measured from. */
    now: number;
};

export const RedirectRow = ({ redirect, now }: RedirectRowProps) => {
    const text = REDIRECTS_TEXT.table;

    return (
        <TableRow>
            <th scope="row" className="px-3 py-2.5 text-left align-middle font-normal">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <code className="break-all font-medium text-primary">{redirect.fromPath}</code>
                    <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                    <span className="sr-only">{text.to}</span>
                    <code className="break-all">{redirect.toPath}</code>
                </span>
            </th>
            <TableCell>
                <RedirectBadges redirect={redirect} />
            </TableCell>
            <TableCell className="whitespace-nowrap tabular-nums">{text.hitCount(redirect.hitCount)}</TableCell>
            <TableCell className="whitespace-nowrap">
                {redirect.lastHitAt ? (
                    <time dateTime={redirect.lastHitAt} title={formatDateTime(redirect.lastHitAt)}>
                        {formatRelative(redirect.lastHitAt, now)}
                    </time>
                ) : (
                    <span className="text-muted-foreground">{text.neverHit}</span>
                )}
            </TableCell>
            <TableCell className="whitespace-nowrap">
                <time dateTime={redirect.createdAt} title={formatDateTime(redirect.createdAt)}>
                    {formatDate(redirect.createdAt)}
                </time>
                <span className="block text-xs text-muted-foreground">{text.createdBy(redirect.createdBy)}</span>
            </TableCell>
            <TableCell>
                <div className="flex justify-end gap-2 whitespace-nowrap">
                    <EditRedirectDialog redirect={redirect} />
                    <DeleteRedirectDialog redirect={redirect} />
                </div>
            </TableCell>
        </TableRow>
    );
};
