import { Button } from '@brickhouse/ui/ui/button';
import { HTTP_STATUS, hasStatus } from '@/lib/api/api-error';
import { APP_TEXT } from '@/lib/ui-text';
import { describeQueryError } from './describe-query-error';

type QueryErrorMessageProps = {
    error: unknown;
    /** The page's own wording of what could not be loaded. */
    message: string;
    onRetry?: () => void;
};

/** A failed read, with a retry unless the answer was "no access" (asking again will not change it). */
export const QueryErrorMessage = ({ error, message, onRetry }: QueryErrorMessageProps) => {
    const canRetry = onRetry !== undefined && !hasStatus(error, HTTP_STATUS.forbidden);

    return (
        <div role="alert" className="rounded-xl border border-destructive/30 bg-card p-5 text-sm">
            <p className="font-medium text-destructive">{describeQueryError(error, message)}</p>
            {canRetry && (
                <Button variant="outline" size="sm" className="mt-3" onClick={onRetry}>
                    {APP_TEXT.common.retry}
                </Button>
            )}
        </div>
    );
};
