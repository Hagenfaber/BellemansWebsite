import { Table, TableBody, TableCaption, TableHead, TableHeader, TableRow } from '@brickhouse/ui/ui/table';
import { cn } from '@brickhouse/ui/utils';
import type { ContactRequestListItem } from '../types';
import { MESSAGES_TEXT } from '../utils/messages-text';
import { MessageRow } from './message-row';

type MessagesTableProps = {
    requests: ContactRequestListItem[];
    now: number;
    /** The rows belong to the previous page or filter while the next one loads. */
    stale: boolean;
    onOpen: (id: string) => void;
};

export const MessagesTable = ({ requests, now, stale, onOpen }: MessagesTableProps) => {
    const text = MESSAGES_TEXT.table;

    return (
        <Table aria-busy={stale} className={cn('transition-opacity', stale && 'opacity-60')}>
            <TableCaption className="sr-only">{text.caption}</TableCaption>
            <TableHeader>
                <TableRow>
                    <TableHead scope="col">{text.receivedAt}</TableHead>
                    <TableHead scope="col">{text.name}</TableHead>
                    <TableHead scope="col">{text.email}</TableHead>
                    <TableHead scope="col">{text.status}</TableHead>
                    <TableHead scope="col" className="text-right">
                        {text.attempts}
                    </TableHead>
                    <TableHead scope="col">{text.delivery}</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {requests.map((request) => (
                    <MessageRow key={request.id} request={request} now={now} onOpen={onOpen} />
                ))}
            </TableBody>
        </Table>
    );
};
