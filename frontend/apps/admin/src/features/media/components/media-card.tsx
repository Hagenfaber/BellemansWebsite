import type { MediaItem } from '../types';
import { mediaSummary } from '../utils/media-labels';
import { MediaThumbnail } from './media-thumbnail';
import { UsageCountBadge } from './usage-count-badge';

type MediaCardProps = {
    media: MediaItem;
    onOpen: (media: MediaItem) => void;
};

/** One file in the library grid; the whole card is the button that opens its detail panel. */
export const MediaCard = ({ media, onOpen }: MediaCardProps) => (
    <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => onOpen(media)}
        className="group flex w-full flex-col overflow-hidden rounded-xl border border-primary/10 bg-card text-left shadow-sm transition hover:border-primary/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
        <MediaThumbnail media={media} className="aspect-4/3 w-full" />
        <span className="flex min-w-0 flex-col gap-1.5 p-3">
            <span className="truncate text-sm font-medium text-primary" title={media.fileName}>
                {media.fileName}
            </span>
            <span className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>{mediaSummary(media)}</span>
                <UsageCountBadge count={media.usageCount} />
            </span>
        </span>
    </button>
);
