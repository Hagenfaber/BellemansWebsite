import { Button } from '@brickhouse/ui/ui/button';
import { ConfirmDialog } from '@brickhouse/ui/ui/confirm-dialog';
import { Trash2 } from 'lucide-react';
import { APP_TEXT } from '@/lib/ui-text';
import { useDeleteRedirect } from '../hooks/use-delete-redirect';
import type { Redirect } from '../types';
import { REDIRECTS_TEXT } from '../utils/redirects-text';

type DeleteRedirectDialogProps = {
    redirect: Redirect;
};

/** Deletes a redirect after confirmation; visitors of the old path then get a 404 again. */
export const DeleteRedirectDialog = ({ redirect }: DeleteRedirectDialogProps) => {
    const action = useDeleteRedirect(redirect);
    const text = REDIRECTS_TEXT.remove;

    return (
        <>
            <Button
                variant="outline"
                size="sm"
                className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                aria-label={text.open(redirect.fromPath)}
                onClick={() => action.setOpen(true)}
            >
                <Trash2 aria-hidden="true" />
                {text.action}
            </Button>
            <ConfirmDialog
                open={action.open}
                title={text.title}
                description={text.description(redirect.fromPath, redirect.toPath)}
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
