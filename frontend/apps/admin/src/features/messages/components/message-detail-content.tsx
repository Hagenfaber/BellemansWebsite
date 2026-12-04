import { SheetHeader, SheetTitle } from '@brickhouse/ui/ui/sheet';
import { formatDateTime } from '@/lib/format';
import type { ContactRequestDetail } from '../types';
import { MESSAGES_TEXT } from '../utils/messages-text';
import { DeleteMessageDialog } from './delete-message-dialog';
import { DeliveryAttemptsTable } from './delivery-attempts-table';
import { DetailSection } from './detail-section';
import { MessageContactDetails } from './message-contact-details';
import { MessageStatusPanel } from './message-status-panel';

type MessageDetailContentProps = {
    request: ContactRequestDetail;
    now: number;
    onDeleted: () => void;
};

/** A loaded message: its status first, then the message as written, the sender and every attempt. */
export const MessageDetailContent = ({ request, now, onDeleted }: MessageDetailContentProps) => {
    const text = MESSAGES_TEXT.detail;

    return (
        <>
            <SheetHeader className="pr-8">
                <SheetTitle className="text-primary">{text.title(request.name)}</SheetTitle>
                <p className="text-sm text-muted-foreground">{text.receivedAt(formatDateTime(request.createdAt))}</p>
            </SheetHeader>
            <MessageStatusPanel request={request} now={now} />
            <DetailSection title={text.message}>
                <p className="whitespace-pre-wrap break-words rounded-lg border border-primary/10 bg-background p-4 text-sm">
                    {request.message}
                </p>
            </DetailSection>
            <MessageContactDetails request={request} />
            <DeliveryAttemptsTable attempts={request.deliveryAttempts} />
            <div className="flex justify-end border-t border-primary/10 pt-4">
                <DeleteMessageDialog request={request} onDeleted={onDeleted} />
            </div>
        </>
    );
};
