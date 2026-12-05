import { Button } from '@brickhouse/ui/ui/button';
import { ConfirmDialog } from '@brickhouse/ui/ui/confirm-dialog';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { APP_TEXT } from '@/lib/ui-text';
import { useResetNotificationTemplateMutation } from '../api/use-reset-notification-template-mutation';
import { CONTACT_EMAILS_TEXT } from '../utils/contact-emails-text';

type ResetNotificationButtonProps = {
    /** Called once the default is back, to drop any unsaved edits of the stored template. */
    onReset: () => void;
};

/**
 * "Standaard herstellen" after confirmation: the stored notification is deleted and the built-in one
 * applies again. The query client toasts the outcome; after a failure the dialog stays open.
 */
export const ResetNotificationButton = ({ onReset }: ResetNotificationButtonProps) => {
    const [open, setOpen] = useState(false);
    const mutation = useResetNotificationTemplateMutation();
    const text = CONTACT_EMAILS_TEXT.reset;

    const confirm = async () => {
        try {
            await mutation.mutateAsync();
        } catch {
            // Already toasted by the query client; the dialog stays open.
            return;
        }

        setOpen(false);
        onReset();
    };

    return (
        <>
            <Button type="button" variant="outline" onClick={() => setOpen(true)}>
                <RotateCcw aria-hidden="true" />
                {text.action}
            </Button>
            <ConfirmDialog
                open={open}
                title={text.title}
                description={text.description}
                cancelLabel={APP_TEXT.common.cancel}
                confirmLabel={text.confirm}
                pendingLabel={text.pending}
                destructive
                pending={mutation.isPending}
                onCancel={() => setOpen(false)}
                onConfirm={() => void confirm()}
            />
        </>
    );
};
