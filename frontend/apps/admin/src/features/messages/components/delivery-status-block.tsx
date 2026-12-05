import type { ReactNode } from 'react';
import { MESSAGES_TEXT } from '../utils/messages-text';
import { DetailSection } from './detail-section';
import { ExpandableText } from './expandable-text';

type DeliveryStatusBlockProps = {
    title: string;
    /** The status badge, or what stands in for it. */
    badge: ReactNode;
    explanation: string;
    lastError: string | null;
};

/** One e-mail of a message: its status, what that means, and the last error when there is one. */
export const DeliveryStatusBlock = ({ title, badge, explanation, lastError }: DeliveryStatusBlockProps) => (
    <DetailSection title={title} aside={badge} className="gap-2">
        <p className="text-sm">{explanation}</p>
        {lastError && (
            <div className="grid gap-1">
                <p className="text-xs font-medium text-muted-foreground">{MESSAGES_TEXT.detail.lastError}</p>
                <ExpandableText text={lastError} />
            </div>
        )}
    </DetailSection>
);
