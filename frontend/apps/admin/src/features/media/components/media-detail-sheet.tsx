import { ConfirmDialog } from '@brickhouse/ui/ui/confirm-dialog';
import { Sheet, SheetContent } from '@brickhouse/ui/ui/sheet';
import { useState } from 'react';
import { APP_TEXT } from '@/lib/ui-text';
import { MEDIA_TEXT } from '../utils/media-text';
import { MediaDetailLoader } from './media-detail-loader';

type MediaDetailSheetProps = {
    /** The open media item; none closes the sheet. */
    id: string | undefined;
    onClose: () => void;
};

/**
 * A media item in a panel from the right. Closing it with unsaved edits (Escape, a click outside, the
 * close button) asks first; deleting the item closes it straight away.
 */
export const MediaDetailSheet = ({ id, onClose }: MediaDetailSheetProps) => {
    const [changed, setChanged] = useState(false);
    const [confirmingDiscard, setConfirmingDiscard] = useState(false);
    const text = MEDIA_TEXT.details.discard;

    const close = () => {
        setChanged(false);
        setConfirmingDiscard(false);
        onClose();
    };

    const requestClose = (open: boolean) => {
        if (open) {
            return;
        }

        if (changed) {
            setConfirmingDiscard(true);
            return;
        }

        close();
    };

    return (
        <>
            <Sheet open={id !== undefined} onOpenChange={requestClose}>
                <SheetContent
                    closeLabel={APP_TEXT.common.close}
                    aria-describedby={undefined}
                    className="flex w-full flex-col gap-6 overflow-y-auto bg-card text-card-foreground sm:max-w-3xl"
                >
                    {id && <MediaDetailLoader key={id} id={id} onChangedChange={setChanged} onDeleted={close} />}
                </SheetContent>
            </Sheet>
            <ConfirmDialog
                open={confirmingDiscard}
                title={text.title}
                description={text.description}
                cancelLabel={APP_TEXT.common.cancel}
                confirmLabel={text.confirm}
                destructive
                onCancel={() => setConfirmingDiscard(false)}
                onConfirm={close}
            />
        </>
    );
};
