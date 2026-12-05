import { Badge } from '@brickhouse/ui/ui/badge';
import { TableCell, TableRow } from '@brickhouse/ui/ui/table';
import { formatDateTime } from '@/lib/format';
import type { ContactDeliveryAttempt } from '../types';
import { describeAttempt } from '../utils/delivery-attempts';
import { MESSAGES_TEXT } from '../utils/messages-text';
import { ExpandableText } from './expandable-text';

type DeliveryAttemptRowProps = {
    attempt: ContactDeliveryAttempt;
};

export const DeliveryAttemptRow = ({ attempt }: DeliveryAttemptRowProps) => {
    const description = describeAttempt(attempt);

    return (
        <TableRow className="align-top">
            <TableCell className="whitespace-nowrap align-top">
                <time dateTime={attempt.at}>{formatDateTime(attempt.at)}</time>
            </TableCell>
            <TableCell className="whitespace-nowrap align-top">
                <Badge variant={attempt.kind === 'autoReply' ? 'outline' : 'muted'}>{description.kind}</Badge>
            </TableCell>
            <TableCell className="whitespace-nowrap align-top tabular-nums">{description.statusCode}</TableCell>
            <TableCell className="align-top">
                <Badge variant={attempt.success ? 'accent' : 'destructive'}>{description.outcome}</Badge>
            </TableCell>
            <TableCell className="align-top">{description.errorKind}</TableCell>
            <TableCell className="min-w-56 max-w-80 align-top">
                {attempt.responseText ? (
                    <ExpandableText text={attempt.responseText} />
                ) : (
                    <span className="text-muted-foreground">{MESSAGES_TEXT.attempts.noResponseText}</span>
                )}
            </TableCell>
            <TableCell className="whitespace-nowrap text-right align-top tabular-nums">
                {description.duration}
            </TableCell>
        </TableRow>
    );
};
