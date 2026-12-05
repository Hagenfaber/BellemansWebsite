import { cn } from '@brickhouse/ui/utils';
import { Reply } from 'lucide-react';
import type { ContactRequestStatus } from '../types';
import { statusLabel } from '../utils/message-status';
import { MESSAGES_TEXT } from '../utils/messages-text';

type AutoReplyIndicatorProps = {
    status: ContactRequestStatus | null;
};

const STATUS_COLOR: Record<ContactRequestStatus, string> = {
    sent: 'text-primary',
    pending: 'text-muted-foreground',
    failed: 'text-destructive',
};

/** A small reply icon next to the list's status when the visitor gets an automatic reply. */
export const AutoReplyIndicator = ({ status }: AutoReplyIndicatorProps) => {
    if (status === null) {
        return null;
    }

    const label = MESSAGES_TEXT.autoReply.indicator(statusLabel(status));

    return (
        <span title={label} className={cn('inline-flex items-center', STATUS_COLOR[status])}>
            <Reply aria-hidden="true" className="size-4" />
            <span className="sr-only">{label}</span>
        </span>
    );
};
