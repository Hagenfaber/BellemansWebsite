import { cn } from '@brickhouse/ui/utils';
import type { ResolvedImage } from '@/lib/api/types';
import {
    aspectRatio,
    dimensionAttributes,
    focalPosition,
    type ImageSizes,
    imageLoading,
} from '@/lib/media/responsive-image';

type ResponsiveImageProps = {
    image: ResolvedImage;
    sizes: ImageSizes;
    className?: string;
    priority?: boolean;
    /** Preview marking from `useCmsAttributes().field(...)`. */
    cmsAttributes?: Partial<Record<string, string>>;
};

/**
 * A media-library image: WebP srcset, reserved aspect ratio, focal point, lazy unless it is the first hero.
 * `w-auto` keeps max-width/max-height clamping proportional despite the width attribute; a `w-*` class overrides it.
 */
export const ResponsiveImage = ({ image, sizes, className, priority = false, cmsAttributes }: ResponsiveImageProps) => (
    <img
        src={image.url}
        srcSet={image.srcset || undefined}
        sizes={sizes}
        alt={image.alt}
        className={cn('w-auto', className)}
        style={{ objectPosition: focalPosition(image), aspectRatio: aspectRatio(image) }}
        {...dimensionAttributes(image)}
        {...imageLoading(priority)}
        {...cmsAttributes}
    />
);
