import { Badge } from '@brickhouse/ui/ui/badge';
import type { ContactRequestStatus } from '../types';
import { statusBadgeVariant, statusLabel } from '../utils/message-status';

type MessageStatusBadgeProps = {
    status: ContactRequestStatus;
};

/** "Verzonden" in mint, "In wachtrij" muted, "Mislukt" in red. */
export const MessageStatusBadge = ({ status }: MessageStatusBadgeProps) => (
    <Badge variant={statusBadgeVariant(status)}>{statusLabel(status)}</Badge>
);
