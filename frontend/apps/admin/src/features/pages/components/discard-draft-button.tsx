import { Button } from '@brickhouse/ui/ui/button';
import { ConfirmDialog } from '@brickhouse/ui/ui/confirm-dialog';
import { Undo2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { APP_TEXT } from '@/lib/ui-text';
import { useDiscardPageMutation } from '../api/use-discard-page-mutation';
import type { BuilderSession } from '../types';
import { PAGES_TEXT } from '../utils/pages-text';

type DiscardDraftButtonProps = { session: BuilderSession };

/** Back to the published version; only offered when there is one and the draft differs from it. */
export const DiscardDraftButton = ({ session }: DiscardDraftButtonProps) => {
    const [open, setOpen] = useState(false);
    const mutation = useDiscardPageMutation(session.server.id);
    const text = PAGES_TEXT.discard;
    if (!session.server.published || session.server.status !== 'changed') {
        return null;
    }

    const confirm = async () => {
        await session.flush();
        session.load(await mutation.mutateAsync());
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
