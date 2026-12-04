import { Button } from '@brickhouse/ui/ui/button';
import { Link } from '@tanstack/react-router';
import { AlertTriangle } from 'lucide-react';
import { useAuth } from '@/lib/auth/use-auth';
import { useContactRequestsSummaryQuery } from '../api/use-contact-requests-summary-query';
import { MESSAGES_TEXT } from '../utils/messages-text';

/**
 * The dashboard's warning that contact messages did not reach the practice. Renders nothing for
 * editors (who may not read messages) and while nothing failed; the counts refresh every minute.
 */
export const FailedMessagesAlert = () => {
    const { can } = useAuth();
    const { data: summary } = useContactRequestsSummaryQuery();
    const text = MESSAGES_TEXT.alert;

    if (!can('manageMessages') || !summary || summary.failed <= 0) {
        return null;
    }

    return (
        <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm sm:flex-row sm:items-center sm:justify-between"
        >
            <div className="flex gap-3">
                <AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-destructive" />
                <div className="space-y-1">
                    <p className="font-semibold text-destructive">{text.failed(summary.failed)}</p>
                    <p className="text-muted-foreground">{text.hint}</p>
                    {summary.pending > 0 && <p className="text-muted-foreground">{text.pending(summary.pending)}</p>}
                </div>
            </div>
            <Button asChild variant="outline" size="sm" className="w-fit shrink-0">
                <Link to="/messages">{text.view}</Link>
            </Button>
        </div>
    );
};
