import { Skeleton } from '@brickhouse/ui/ui/skeleton';
import { cn } from '@brickhouse/ui/utils';
import { FileQuestion } from 'lucide-react';
import { APP_TEXT } from '@/lib/ui-text';
import { useMediaDetailQuery } from '../api/use-media-detail-query';
import type { MediaKind } from '../types';
import { MEDIA_TEXT } from '../utils/media-text';
import { MediaThumbnail } from './media-thumbnail';

type MediaPreviewProps = {
    mediaId: string;
    kind: MediaKind;
    /** Size the preview here, e.g. `h-28 w-44`; the thumbnail fills it. */
    className?: string;
};

const FRAME = 'relative h-20 w-32 shrink-0 overflow-hidden rounded-md border border-primary/10 bg-muted';

/**
 * A small thumbnail of the media item a field holds, with its file name. An id the library does not
 * know (deleted, or never there) shows a neutral icon and "Onbekend bestand".
 */
export const MediaPreview = ({ mediaId, kind, className }: MediaPreviewProps) => {
    const { data: media, isLoading } = useMediaDetailQuery(mediaId);
    const frame = cn(FRAME, className);

    if (isLoading) {
        return (
            <Skeleton role="status" className={frame}>
                <span className="sr-only">{APP_TEXT.common.loading}</span>
            </Skeleton>
        );
    }

    if (!media) {
        return (
            <figure className={cn(frame, 'flex flex-col items-center justify-center gap-1 text-muted-foreground')}>
                <FileQuestion aria-hidden="true" className="size-5" />
                <figcaption className="text-xs">{MEDIA_TEXT.preview.unknown}</figcaption>
            </figure>
        );
    }

    return (
        <figure className={frame} aria-label={MEDIA_TEXT.preview.label(MEDIA_TEXT.kinds[kind], media.fileName)}>
            <MediaThumbnail media={media} className="size-full" />
            <figcaption
                className="absolute inset-x-0 bottom-0 truncate bg-primary/80 px-2 py-1 text-xs text-primary-foreground"
                title={media.fileName}
            >
                {media.fileName}
            </figcaption>
        </figure>
    );
};
