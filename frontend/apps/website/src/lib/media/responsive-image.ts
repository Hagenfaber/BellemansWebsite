import type { ResolvedImage } from '@/lib/api/types';

/** `sizes` for the layouts the sections use; the browser picks the srcset width from them. */
export const IMAGE_SIZES = {
    fullWidth: '100vw',
    /** The article column: at most 56rem (896px) wide, minus its padding. */
    article: '(min-width: 896px) 832px, 100vw',
    half: '(min-width: 768px) 50vw, 100vw',
    third: '(min-width: 768px) 33vw, 100vw',
    quarter: '(min-width: 768px) 25vw, 100vw',
    portrait: '96px',
} as const;

export type ImageSizes = (typeof IMAGE_SIZES)[keyof typeof IMAGE_SIZES];

const toPercent = (value: number) => `${Math.round(Math.min(Math.max(value, 0), 1) * 100)}%`;

/** CSS `object-position` from the media focal point, so cropping keeps the chosen subject in view. */
export const focalPosition = (image: Pick<ResolvedImage, 'focalX' | 'focalY'>): string =>
    `${toPercent(image.focalX)} ${toPercent(image.focalY)}`;

type LoadingAttributes = {
    loading: 'eager' | 'lazy';
    decoding: 'async';
    fetchPriority: 'high' | undefined;
};

/** The first hero image loads at once with high priority; every other image waits until it nears the viewport. */
export const imageLoading = (priority: boolean): LoadingAttributes => ({
    loading: priority ? 'eager' : 'lazy',
    decoding: 'async',
    fetchPriority: priority ? 'high' : undefined,
});

/** width/height attributes reserve the aspect ratio before the image loads; 0 (unknown) is left out. */
export const dimensionAttributes = (image: Pick<ResolvedImage, 'width' | 'height'>) => {
    if (image.width <= 0 || image.height <= 0) {
        return {};
    }

    return { width: image.width, height: image.height };
};

/**
 * The original's exact aspect ratio: a WebP rendition's height is rounded to whole pixels, so its own ratio
 * differs slightly per width and would shift the layout by a fraction of a pixel.
 */
export const aspectRatio = (image: Pick<ResolvedImage, 'width' | 'height'>): string | undefined => {
    if (image.width <= 0 || image.height <= 0) {
        return undefined;
    }

    return `${image.width} / ${image.height}`;
};
