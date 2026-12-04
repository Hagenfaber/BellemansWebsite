import { useRef } from 'react';
import type { ResolvedVideo } from '@/lib/content/resolved-values';
import { useMarqueeAnimation } from './use-marquee-animation';

type VideoCarouselProps = {
    videos: readonly ResolvedVideo[];
    /** Below the fold the browser fetches nothing until playback starts. */
    belowFold?: boolean;
};

/** Muted background videos scrolling sideways; the list is rendered twice for a seamless loop. */
export const VideoCarousel = ({ videos, belowFold = false }: VideoCarouselProps) => {
    const carouselRef = useRef<HTMLDivElement>(null);
    useMarqueeAnimation(carouselRef);

    const loop = [
        ...videos.map((video, index) => ({ video, key: `${video.mediaId}-${index}` })),
        ...videos.map((video, index) => ({ video, key: `duplicate-${video.mediaId}-${index}` })),
    ];

    return (
        <div className="absolute inset-0 overflow-hidden w-full h-full z-0 pointer-events-none">
            <div ref={carouselRef} className={'flex h-full'}>
                {loop.map(({ video, key }) => (
                    <video
                        key={key}
                        className="h-full w-auto object-cover"
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload={belowFold ? 'none' : 'auto'}
                    >
                        <source src={video.url} type={video.contentType} />
                    </video>
                ))}
            </div>
        </div>
    );
};
