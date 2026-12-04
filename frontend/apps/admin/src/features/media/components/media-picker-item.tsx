import { cn } from '@brickhouse/ui/utils';
import { Check } from 'lucide-react';
import type { MediaItem } from '../types';
import { MEDIA_TEXT } from '../utils/media-text';
import { MediaThumbnail } from './media-thumbnail';

type MediaPickerItemProps = {
    media: MediaItem;
    /** The item the field holds now. */
    selected: boolean;
    onPick: (media: MediaItem) => void;
};

/** One choice in the picker: a button that picks the file at once; the current one is marked. */
export const MediaPickerItem = ({ media, selected, onPick }: MediaPickerItemProps) => (
    <button
        type="button"
        aria-current={selected ? 'true' : undefined}
        onClick={() => onPick(media)}
        className={cn(
            'relative flex w-full flex-col overflow-hidden rounded-lg border bg-card text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
            selected ? 'border-primary ring-2 ring-primary' : 'border-primary/10 hover:border-primary/40',
        )}
    >
        <MediaThumbnail media={media} className="aspect-4/3 w-full" />
        <span className="truncate px-2 py-1.5 text-xs font-medium text-primary" title={media.fileName}>
            {media.fileName}
        </span>
        {selected && (
            <span className="absolute top-1.5 right-1.5 rounded-full bg-primary p-1 text-primary-foreground">
                <Check aria-hidden="true" className="size-3" />
                <span className="sr-only">{MEDIA_TEXT.picker.selected}</span>
            </span>
        )}
    </button>
);
