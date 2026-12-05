import { Badge } from '@brickhouse/ui/ui/badge';
import type { ContactRequestDetail } from '../types';
import { autoReplyExplanation, statusExplanation } from '../utils/delivery-timing';
import { canRetry } from '../utils/message-status';
import { MESSAGES_TEXT } from '../utils/messages-text';
import { DeliveryStatusBlock } from './delivery-status-block';
import { MessageStatusBadge } from './message-status-badge';
import { RetryMessageButton } from './retry-message-button';

type MessageStatusPanelProps = {
    request: ContactRequestDetail;
    now: number;
};

/**
 * Both e-mails of a message, the notification to the practice and the automatic reply to the visitor,
 * each with its status and last error, and "Opnieuw versturen" when either failed (it re-queues both).
 */
export const MessageStatusPanel = ({ request, now }: MessageStatusPanelProps) => {
    const { autoReply } = request;

    return (
        <div className="grid gap-4 rounded-lg border border-primary/10 bg-background p-4">
            <DeliveryStatusBlock
                title={MESSAGES_TEXT.detail.notification}
                badge={<MessageStatusBadge status={request.status} />}
                explanation={statusExplanation(request, now)}
                lastError={request.lastError}
            />
            <DeliveryStatusBlock
                title={MESSAGES_TEXT.autoReply.heading}
                badge={
                    autoReply ? (
                        <MessageStatusBadge status={autoReply.status} />
                    ) : (
                        <Badge variant="outline">{MESSAGES_TEXT.autoReply.none}</Badge>
                    )
                }
                explanation={autoReplyExplanation(request, now)}
                lastError={autoReply?.lastError ?? null}
            />
            {canRetry(request) && <RetryMessageButton id={request.id} />}
        </div>
    );
};
