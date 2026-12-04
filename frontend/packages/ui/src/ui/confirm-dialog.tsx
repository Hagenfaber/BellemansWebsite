import type { ReactNode } from 'react';
import { Button } from '#/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '#/ui/dialog';

type ConfirmDialogProps = {
    open: boolean;
    title: string;
    description?: ReactNode;
    /** Anything the decision needs beyond the description, such as an error line. */
    children?: ReactNode;
    /** Every label comes from the consuming app, in its own language. */
    cancelLabel: string;
    confirmLabel: string;
    pendingLabel?: string;
    /** Styles the confirm button as destructive. */
    destructive?: boolean;
    /** Disables both buttons and swaps the confirm label for {@link pendingLabel}. */
    pending?: boolean;
    onCancel: () => void;
    onConfirm: () => void;
};

/**
 * A yes/no confirmation. Escape, a click outside and Cancel all cancel; while {@link pending} the
 * dialog stays open. Focus starts on Cancel, so a stray Enter never confirms a destructive action.
 */
export const ConfirmDialog = ({
    open,
    title,
    description,
    children,
    cancelLabel,
    confirmLabel,
    pendingLabel,
    destructive = false,
    pending = false,
    onCancel,
    onConfirm,
}: ConfirmDialogProps) => (
    <Dialog open={open} onOpenChange={(next) => !next && !pending && onCancel()}>
        <DialogContent role="alertdialog">
            <DialogHeader>
                <DialogTitle>{title}</DialogTitle>
                {description && <DialogDescription>{description}</DialogDescription>}
            </DialogHeader>
            {children}
            <DialogFooter>
                <Button variant="outline" onClick={onCancel} disabled={pending} autoFocus>
                    {cancelLabel}
                </Button>
                <Button variant={destructive ? 'destructive' : 'default'} onClick={onConfirm} disabled={pending}>
                    {pending && pendingLabel ? pendingLabel : confirmLabel}
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
);
