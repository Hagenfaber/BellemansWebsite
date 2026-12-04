import { Sheet, SheetContent } from '@brickhouse/ui/ui/sheet';
import { APP_TEXT } from '@/lib/ui-text';
import { MessageDetail } from './message-detail';

type MessageDetailSheetProps = {
    /** The open message; none closes the sheet. */
    id: string | undefined;
    now: number;
    onClose: () => void;
};

/** A message in a panel from the right; closing it (or deleting the message) clears the selection. */
export const MessageDetailSheet = ({ id, now, onClose }: MessageDetailSheetProps) => (
    <Sheet open={id !== undefined} onOpenChange={(open) => !open && onClose()}>
        <SheetContent
            closeLabel={APP_TEXT.common.close}
            aria-describedby={undefined}
            className="flex w-full flex-col overflow-y-auto bg-card text-card-foreground sm:max-w-2xl"
        >
            {id && <MessageDetail id={id} now={now} onDeleted={onClose} />}
        </SheetContent>
    </Sheet>
);
