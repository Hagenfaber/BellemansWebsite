import { Card, CardContent } from '@brickhouse/ui/ui/card';
import { useState } from 'react';
import { PageHeader } from '@/components/layout';
import { useMinuteClock } from '@/lib/hooks/use-minute-clock';
import { useContactRequestsSummaryQuery } from '../api/use-contact-requests-summary-query';
import { useMessagesList } from '../hooks/use-messages-list';
import { MESSAGES_TEXT } from '../utils/messages-text';
import { retentionNote } from '../utils/retention';
import { MessageDetailSheet } from './message-detail-sheet';
import { MessageStatusFilter } from './message-status-filter';
import { MessagesResults } from './messages-results';

/** Contact form messages, for content admins only (the route guards it, the API enforces it). */
export const MessagesPage = () => {
    const list = useMessagesList();
    const now = useMinuteClock();
    const { data: summary } = useContactRequestsSummaryQuery();
    const [selectedId, setSelectedId] = useState<string>();

    return (
        <>
            <PageHeader
                title={MESSAGES_TEXT.heading}
                description={
                    <>
                        <p>{MESSAGES_TEXT.intro}</p>
                        <p>{retentionNote(summary?.retentionDays)}</p>
                    </>
                }
            />
            <Card className="py-2">
                <CardContent className="space-y-4 px-2 py-2 sm:px-4">
                    <MessageStatusFilter value={list.status} onChange={list.setStatus} />
                    <MessagesResults list={list} now={now} onOpen={setSelectedId} />
                </CardContent>
            </Card>
            <MessageDetailSheet id={selectedId} now={now} onClose={() => setSelectedId(undefined)} />
        </>
    );
};
