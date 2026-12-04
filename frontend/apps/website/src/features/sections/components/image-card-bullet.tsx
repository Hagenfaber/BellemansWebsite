import { CheckCircle } from 'lucide-react';
import type { ResolvedImage } from '@/lib/api/types';

const BULLET_SIZES = '20px';

type ImageCardBulletProps = {
    image: ResolvedImage | undefined;
};

/** The bullet before each point: the section's own small image, or a check in the accent colour. */
export const ImageCardBullet = ({ image }: ImageCardBulletProps) => {
    if (!image) {
        return <CheckCircle className="w-5 h-5 text-site-accent mr-4 shrink-0 mt-1" />;
    }

    return (
        <img
            className="w-5 h-4 mr-4 shrink-0 mt-1"
            src={image.url}
            srcSet={image.srcset || undefined}
            sizes={BULLET_SIZES}
            alt={image.alt}
            loading="lazy"
            decoding="async"
        />
    );
};
