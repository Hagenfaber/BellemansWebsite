import { cn } from '@brickhouse/ui/utils';
import { Film } from 'lucide-react';
import type { MediaItem } from '../types';
import { objectPosition } from '../utils/focal-point';
import { MEDIA_TEXT } from '../utils/media-text';
import { MediaImage } from './media-image';

type MediaThumbnailProps = {
    media: Pick<MediaItem, 'kind' | 'url' | 'thumbnailUrl' | 'focalX' | 'focalY'>;
    /** Size the frame here (e.g. `aspect-4/3 w-full`); the image covers it around the focal point. */
    className?: string;
};

/**
 * A decorative preview that fills its frame: the thumbnail (or the file) of an image, cropped around
 * the focal point; for a video without a thumbnail, its first frame. The text beside it names the file.
 */
export const MediaThumbnail = ({ media, className }: MediaThumbnailProps) => {
    const isVideo = media.kind === 'video';
    const showsVideoFrame = isVideo && !media.thumbnailUrl;

    return (
        <span className={cn('relative block overflow-hidden bg-muted', className)}>
            {showsVideoFrame && (
                <video
                    src={media.url}
                    muted
                    playsInline
                    preload="metadata"
                    tabIndex={-1}
                    aria-hidden="true"
                    className="pointer-events-none size-full object-cover"
                />
            )}
            {!showsVideoFrame && (
                <MediaImage
                    src={media.thumbnailUrl ?? media.url}
                    alt=""
                    draggable={false}
                    className="size-full object-cover"
                    style={{ objectPosition: objectPosition({ x: media.focalX, y: media.focalY }) }}
                />
            )}
            {isVideo && (
                <span className="absolute bottom-1.5 left-1.5 rounded-md bg-primary/80 p-1 text-primary-foreground">
                    <Film aria-hidden="true" className="size-3.5" />
                    <span className="sr-only">{MEDIA_TEXT.grid.videoBadge}</span>
                </span>
            )}
        </span>
    );
};
