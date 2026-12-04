import type { ComponentProps } from 'react';

type MediaImageProps = ComponentProps<'img'> & {
    /** Required: describe the image, or `''` when the text next to it already names it. */
    alt: string;
};

/** Every image of the media feature: lazy and async by default, and the one place that renders `<img>`. */
export const MediaImage = ({ alt, loading = 'lazy', decoding = 'async', ...props }: MediaImageProps) => (
    // biome-ignore lint/performance/noImgElement: a client-only SPA with no image optimiser to defer to.
    <img alt={alt} loading={loading} decoding={decoding} {...props} />
);
