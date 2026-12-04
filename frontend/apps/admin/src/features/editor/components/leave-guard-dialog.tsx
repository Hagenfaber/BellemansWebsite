import { ConfirmDialog } from '@brickhouse/ui/ui/confirm-dialog';
import { EDITOR_TEXT } from '../utils/editor-text';

type LeaveGuardDialogProps = {
    open: boolean;
    saving: boolean;
    onStay: () => void;
    onLeave: () => void;
};

/** Shown while a held navigation saves first; offers to leave anyway only once saving failed. */
export const LeaveGuardDialog = ({ open, saving, onStay, onLeave }: LeaveGuardDialogProps) => {
    const text = EDITOR_TEXT.leave;

    return (
        <ConfirmDialog
            open={open}
            title={text.title}
            description={saving ? text.saving : text.failed}
            cancelLabel={text.stay}
            confirmLabel={text.leave}
            destructive
            pending={saving}
            onCancel={onStay}
            onConfirm={onLeave}
        />
    );
};
