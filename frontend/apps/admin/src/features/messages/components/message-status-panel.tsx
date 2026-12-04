import type { ContactRequestDetail } from '../types';
import { statusExplanation } from '../utils/delivery-timing';
import { MESSAGES_TEXT } from '../utils/messages-text';
import { DetailSection } from './detail-section';
import { ExpandableText } from './expandable-text';
import { MessageStatusBadge } from './message-status-badge';
import { RetryMessageButton } from './retry-message-button';

type MessageStatusPanelProps = {
    request: ContactRequestDetail;
    now: number;
};

/** The status, what it means, the last error, and "Opnieuw versturen" when delivery failed. */
export const MessageStatusPanel = ({ request, now }: MessageStatusPanelProps) => {
    const text = MESSAGES_TEXT.detail;

    return (
        <DetailSection
            title={text.status}
            aside={<MessageStatusBadge status={request.status} />}
            className="gap-3 rounded-lg border border-primary/10 bg-background p-4"
        >
            <p className="text-sm">{statusExplanation(request, now)}</p>
            {request.lastError && (
                <div className="grid gap-1">
                    <p className="text-xs font-medium text-muted-foreground">{text.lastError}</p>
                    <ExpandableText text={request.lastError} />
                </div>
            )}
            {request.status === 'failed' && <RetryMessageButton id={request.id} />}
        </DetailSection>
    );
};
