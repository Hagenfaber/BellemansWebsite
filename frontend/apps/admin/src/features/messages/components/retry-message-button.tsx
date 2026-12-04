import { Button } from '@brickhouse/ui/ui/button';
import { RotateCw } from 'lucide-react';
import { useRetryContactRequestMutation } from '../api/use-retry-contact-request-mutation';
import { MESSAGES_TEXT } from '../utils/messages-text';

type RetryMessageButtonProps = {
    id: string;
};

/** Queues a failed message again; the query client toasts the outcome. */
export const RetryMessageButton = ({ id }: RetryMessageButtonProps) => {
    const mutation = useRetryContactRequestMutation();
    const text = MESSAGES_TEXT.retry;

    return (
        <Button size="sm" className="w-fit" disabled={mutation.isPending} onClick={() => mutation.mutate(id)}>
            <RotateCw aria-hidden="true" />
            {mutation.isPending ? text.pending : text.action}
        </Button>
    );
};
