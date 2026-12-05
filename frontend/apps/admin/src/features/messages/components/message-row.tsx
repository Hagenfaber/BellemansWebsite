import { TableCell, TableRow } from '@brickhouse/ui/ui/table';
import { formatDateTime } from '@/lib/format';
import type { ContactRequestListItem } from '../types';
import { deliveryTimingText } from '../utils/delivery-timing';
import { MESSAGES_TEXT } from '../utils/messages-text';
import { AutoReplyIndicator } from './auto-reply-indicator';
import { MessageStatusBadge } from './message-status-badge';

type MessageRowProps = {
    request: ContactRequestListItem;
    now: number;
    onOpen: (id: string) => void;
};

/**
 * One message. The name is the row's button: one tab stop per row, and its `::after` stretches over
 * the row so a click anywhere opens the message too.
 */
export const MessageRow = ({ request, now, onOpen }: MessageRowProps) => (
    <TableRow className="relative">
        <TableCell className="whitespace-nowrap text-muted-foreground">
            <time dateTime={request.createdAt}>{formatDateTime(request.createdAt)}</time>
        </TableCell>
        <TableCell>
            <button
                type="button"
                aria-label={MESSAGES_TEXT.table.open(request.name)}
                onClick={() => onOpen(request.id)}
                className="cursor-pointer rounded-sm text-left font-medium text-primary underline-offset-4 after:absolute after:inset-0 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                {request.name}
            </button>
        </TableCell>
        <TableCell className="max-w-56 truncate">{request.email}</TableCell>
        <TableCell>
            <span className="inline-flex items-center gap-1.5">
                <MessageStatusBadge status={request.status} />
                <AutoReplyIndicator status={request.autoReplyStatus} />
            </span>
        </TableCell>
        <TableCell className="text-right tabular-nums">{request.attempts}</TableCell>
        <TableCell className="text-muted-foreground">{deliveryTimingText(request, now)}</TableCell>
    </TableRow>
);
