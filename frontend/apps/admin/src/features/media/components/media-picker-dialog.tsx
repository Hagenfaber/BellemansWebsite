import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@brickhouse/ui/ui/dialog';
import { APP_TEXT } from '@/lib/ui-text';
import type { MediaItem, MediaKind } from '../types';
import { MEDIA_TEXT } from '../utils/media-text';
import { MediaPickerBody } from './media-picker-body';

type MediaPickerDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    kind: MediaKind;
    /** The item the field holds now, marked in the grid. */
    selectedId?: string;
    onSelect: (media: MediaItem) => void;
};

/**
 * Chooses an image or a video from the media library for the page builder, or uploads a new one.
 * Picking (or finishing an upload) calls `onSelect` and closes the dialog.
 */
export const MediaPickerDialog = ({ open, onOpenChange, kind, selectedId, onSelect }: MediaPickerDialogProps) => {
    const text = MEDIA_TEXT.picker;

    const pick = (media: MediaItem) => {
        onSelect(media);
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent closeLabel={APP_TEXT.common.close} className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
                <DialogHeader>
                    <DialogTitle>{text.title[kind]}</DialogTitle>
                    <DialogDescription>{text.description[kind]}</DialogDescription>
                </DialogHeader>
                <MediaPickerBody kind={kind} selectedId={selectedId} onPick={pick} />
            </DialogContent>
        </Dialog>
    );
};
