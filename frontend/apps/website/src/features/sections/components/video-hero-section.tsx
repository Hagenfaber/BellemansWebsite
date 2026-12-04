import { VideoCarousel } from '@/components/media';
import { useCmsAttributes } from '@/lib/preview/use-cms-attributes';
import type { SectionProps } from '../types';
import { readVideoHero } from '../utils/section-readers';
import { HeroContent } from './hero-content';

export const VideoHeroSection = ({ section, position }: SectionProps) => {
    const { title, subtitle, description, callToAction, videos } = readVideoHero(section.values);
    const cms = useCmsAttributes();

    return (
        <section className="relative py-20 px-4 text-white">
            <VideoCarousel videos={videos} belowFold={position > 0} />
            <div className="absolute inset-0 bg-site-primary/70 z-10" aria-hidden />
            <HeroContent title={title} subtitle={subtitle} callToAction={callToAction}>
                {description && (
                    <p className="text-xl mb-8 max-w-3xl mx-auto" {...cms.field('description')}>
                        {description}
                    </p>
                )}
            </HeroContent>
        </section>
    );
};
