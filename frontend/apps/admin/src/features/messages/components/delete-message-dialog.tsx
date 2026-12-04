import { Button } from '@brickhouse/ui/ui/button';
import { ConfirmDialog } from '@brickhouse/ui/ui/confirm-dialog';
import { Trash2 } from 'lucide-react';
import { APP_TEXT } from '@/lib/ui-text';
import { useDeleteMessage } from '../hooks/use-delete-message';
import type { ContactRequestDetail } from '../types';
import { MESSAGES_TEXT } from '../utils/messages-text';

type DeleteMessageDialogProps = {
    request: Pick<ContactRequestDetail, 'id' | 'name'>;
    onDeleted: () => void;
};

/** Deletes a message and its attempts after confirmation. */
export const DeleteMessageDialog = ({ request, onDeleted }: DeleteMessageDialogProps) => {
    const action = useDeleteMessage(request.id, onDeleted);
    const text = MESSAGES_TEXT.remove;

    return (
        <>
            <Button
                variant="outline"
                size="sm"
                className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                onClick={() => action.setOpen(true)}
            >
                <Trash2 aria-hidden="true" />
                {text.action}
            </Button>
            <ConfirmDialog
                open={action.open}
                title={text.title}
                description={text.description(request.name)}
                cancelLabel={APP_TEXT.common.cancel}
                confirmLabel={text.confirm}
                pendingLabel={text.pending}
                destructive
                pending={action.isPending}
                onCancel={() => action.setOpen(false)}
                onConfirm={action.confirm}
            />
        </>
    );
};
