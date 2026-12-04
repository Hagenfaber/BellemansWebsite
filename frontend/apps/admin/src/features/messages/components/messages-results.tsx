import { LoadingBlock, QueryErrorMessage } from '@/components/feedback';
import type { MessagesListState } from '../hooks/use-messages-list';
import { emptyListText } from '../utils/message-status';
import { MESSAGES_TEXT } from '../utils/messages-text';
import { pageState } from '../utils/pagination';
import { MessagesPagination } from './messages-pagination';
import { MessagesTable } from './messages-table';

type MessagesResultsProps = {
    list: MessagesListState;
    now: number;
    onOpen: (id: string) => void;
};

/** The selected page: loading, failed, empty for the active filter, or the table with its pagination. */
export const MessagesResults = ({ list, now, onOpen }: MessagesResultsProps) => {
    const { query, status, skip, take, setSkip } = list;

    if (query.isPending) {
        return <LoadingBlock rows={4} />;
    }

    if (query.error) {
        return <QueryErrorMessage error={query.error} message={MESSAGES_TEXT.loadFailed} onRetry={query.refetch} />;
    }

    if (query.data.total === 0) {
        return (
            <p className="rounded-xl border border-dashed border-primary/20 p-8 text-center text-sm text-muted-foreground">
                {emptyListText(status)}
            </p>
        );
    }

    return (
        <div className="space-y-2">
            <MessagesTable requests={query.data.items} now={now} stale={query.isPlaceholderData} onOpen={onOpen} />
            <MessagesPagination page={pageState({ skip, take, total: query.data.total })} onSkipChange={setSkip} />
        </div>
    );
};
