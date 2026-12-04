import { SheetHeader, SheetTitle } from '@brickhouse/ui/ui/sheet';
import { LoadingBlock, QueryErrorMessage } from '@/components/feedback';
import { HTTP_STATUS, hasStatus } from '@/lib/api/api-error';
import { useContactRequestQuery } from '../api/use-contact-request-query';
import { MESSAGES_TEXT } from '../utils/messages-text';
import { MessageDetailContent } from './message-detail-content';

type MessageDetailProps = {
    id: string;
    now: number;
    onDeleted: () => void;
};

/**
 * Loads one message into the sheet. Data already shown wins over a later failed refresh, so the
 * refresh after a delete (a 404) never replaces the message while the sheet closes.
 */
export const MessageDetail = ({ id, now, onDeleted }: MessageDetailProps) => {
    const { data, error, isPending, refetch } = useContactRequestQuery(id);
    const text = MESSAGES_TEXT.detail;

    if (data) {
        return <MessageDetailContent request={data} now={now} onDeleted={onDeleted} />;
    }

    return (
        <>
            <SheetHeader className="pr-8">
                <SheetTitle className="text-primary">{text.fallbackTitle}</SheetTitle>
            </SheetHeader>
            {isPending && <LoadingBlock rows={3} />}
            {error && (
                <QueryErrorMessage
                    error={error}
                    message={hasStatus(error, HTTP_STATUS.notFound) ? text.notFound : text.loadFailed}
                    onRetry={refetch}
                />
            )}
        </>
    );
};
