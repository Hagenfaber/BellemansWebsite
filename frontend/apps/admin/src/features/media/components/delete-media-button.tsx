import { Button } from '@brickhouse/ui/ui/button';
import { ConfirmDialog } from '@brickhouse/ui/ui/confirm-dialog';
import { Trash2 } from 'lucide-react';
import { useId } from 'react';
import { FormError } from '@/components/form';
import { APP_TEXT } from '@/lib/ui-text';
import { useDeleteMedia } from '../hooks/use-delete-media';
import type { MediaItem } from '../types';
import { MEDIA_TEXT } from '../utils/media-text';
import { MediaUsagesList } from './media-usages-list';

type DeleteMediaButtonProps = {
    media: Pick<MediaItem, 'id' | 'fileName' | 'usageCount'>;
    onDeleted: () => void;
};

/**
 * Deletes the file after confirmation. While it is used the button stays focusable but inert
 * (`aria-disabled`), so tabbing to it reads out why; if the API still answers 409, the dialog lists
 * where the file turned out to be used.
 */
export const DeleteMediaButton = ({ media, onDeleted }: DeleteMediaButtonProps) => {
    const action = useDeleteMedia(media, onDeleted);
    const lockedHintId = useId();
    const locked = media.usageCount > 0;
    const text = MEDIA_TEXT.remove;

    return (
        <div className="grid justify-items-start gap-2">
            <Button
                type="button"
                variant="outline"
                aria-disabled={locked}
                aria-describedby={locked ? lockedHintId : undefined}
                onClick={() => !locked && action.setOpen(true)}
                className="text-destructive hover:bg-destructive hover:text-destructive-foreground aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-background aria-disabled:hover:text-destructive"
            >
                <Trash2 aria-hidden="true" />
                {text.action}
            </Button>
            {locked && (
                <p id={lockedHintId} className="text-sm text-muted-foreground">
                    {text.inUse(media.usageCount)}
                </p>
            )}
            <ConfirmDialog
                open={action.open}
                title={text.title(media.fileName)}
                description={text.description}
                cancelLabel={APP_TEXT.common.cancel}
                confirmLabel={text.confirm}
                pendingLabel={text.pending}
                destructive
                pending={action.isPending}
                onCancel={() => action.setOpen(false)}
                onConfirm={action.confirm}
            >
                <FormError message={action.error} />
                {action.conflictUsages && action.conflictUsages.length > 0 && (
                    <MediaUsagesList usages={action.conflictUsages} />
                )}
            </ConfirmDialog>
        </div>
    );
};
