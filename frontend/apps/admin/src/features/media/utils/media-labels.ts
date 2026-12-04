import { formatFileSize } from '@/lib/format';
import type { MediaItem, MediaUsage } from '../types';
import { MEDIA_TEXT } from './media-text';

type Dimensions = Pick<MediaItem, 'width' | 'height'>;

/** Width and height when both are known: images always, videos only if the API measured them. */
export const knownDimensions = ({ width, height }: Dimensions): { width: number; height: number } | undefined => {
    if (!width || !height) {
        return undefined;
    }

    return { width, height };
};

/** The one-line summary on a card: "1920 × 1080" for a measured file, else its size. */
export const mediaSummary = (media: Pick<MediaItem, 'width' | 'height' | 'size'>): string => {
    const dimensions = knownDimensions(media);
    if (!dimensions) {
        return formatFileSize(media.size);
    }

    return MEDIA_TEXT.grid.dimensions(dimensions.width, dimensions.height);
};

/** A stable React key: one usage is one field of one section of one document. */
export const usageKey = (usage: MediaUsage): string =>
    [usage.targetType, usage.targetId, usage.sectionId, usage.field, usage.document].join(':');
