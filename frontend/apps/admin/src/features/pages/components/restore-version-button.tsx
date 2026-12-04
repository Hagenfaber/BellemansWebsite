import { Button } from '@brickhouse/ui/ui/button';
import { ConfirmDialog } from '@brickhouse/ui/ui/confirm-dialog';
import { History } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { APP_TEXT } from '@/lib/ui-text';
import { useRestorePageVersionMutation } from '../api/use-restore-page-version-mutation';
import type { PageDetail } from '../types';
import { PAGES_TEXT } from '../utils/pages-text';

type RestoreVersionButtonProps = {
    pageId: string;
    number: number;
    /** Saves pending edits first, so nothing typed just before is lost; false stops the restore. */
    beforeRestore: () => Promise<boolean>;
    onRestored: (detail: PageDetail) => void;
};

export const RestoreVersionButton = ({ pageId, number, beforeRestore, onRestored }: RestoreVersionButtonProps) => {
    const [open, setOpen] = useState(false);
    const mutation = useRestorePageVersionMutation(pageId, number);
    const text = PAGES_TEXT.versions;

    const confirm = async () => {
        if (!(await beforeRestore())) {
            toast.error(PAGES_TEXT.publish.saveFirst);
            return;
        }

        const detail = await mutation.mutateAsync();
        onRestored(detail);
        toast.success(text.restored(number));
        setOpen(false);
    };

    return (
        <>
            <Button onClick={() => setOpen(true)}>
                <History aria-hidden="true" />
                {text.restore}
            </Button>
            <ConfirmDialog
                open={open}
                title={text.restoreTitle(number)}
                description={text.restoreDescription}
                cancelLabel={APP_TEXT.common.cancel}
                confirmLabel={text.restore}
                pendingLabel={text.restoring}
                pending={mutation.isPending}
                onCancel={() => setOpen(false)}
                onConfirm={() => void confirm().catch(() => undefined)}
            />
        </>
    );
};
