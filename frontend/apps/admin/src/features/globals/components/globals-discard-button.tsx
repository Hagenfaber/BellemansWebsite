import { Button } from '@brickhouse/ui/ui/button';
import { ConfirmDialog } from '@brickhouse/ui/ui/confirm-dialog';
import { Undo2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { APP_TEXT } from '@/lib/ui-text';
import { useDiscardGlobalsMutation } from '../api/use-discard-globals-mutation';
import type { GlobalsEditorState } from '../hooks/use-globals-editor';
import { GLOBALS_TEXT } from '../utils/globals-text';

type GlobalsDiscardButtonProps = { state: GlobalsEditorState; changed: boolean };

/** Back to the published globals; only when they were published and the draft differs. */
export const GlobalsDiscardButton = ({ state, changed }: GlobalsDiscardButtonProps) => {
    const [open, setOpen] = useState(false);
    const mutation = useDiscardGlobalsMutation();
    const text = GLOBALS_TEXT.discard;
    if (!state.server.published || !changed) {
        return null;
    }

    const confirm = async () => {
        await state.editor.autosave.flush();
        state.load(await mutation.mutateAsync());
        toast.success(text.done);
        setOpen(false);
    };

    return (
        <>
            <Button variant="ghost" onClick={() => setOpen(true)}>
                <Undo2 aria-hidden="true" />
                {text.open}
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
                onConfirm={() => void confirm().catch(() => undefined)}
            />
        </>
    );
};
