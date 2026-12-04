import { RichText } from '@/components/content';
import { ResponsiveImage } from '@/components/media';
import { IMAGE_SIZES } from '@/lib/media/responsive-image';
import { useCmsAttributes } from '@/lib/preview/use-cms-attributes';
import type { readImageHero } from '../utils/section-readers';
import { HeroContent } from './hero-content';

type ImageHeroBackgroundProps = {
    hero: ReturnType<typeof readImageHero>;
    priority: boolean;
};

/** Full-width image behind centered text with the green overlay of the video hero; the focal point stays in view. */
export const ImageHeroBackground = ({ hero, priority }: ImageHeroBackgroundProps) => {
    const cms = useCmsAttributes();

    return (
        <section className="relative py-20 px-4 text-white overflow-hidden">
            {hero.image && (
                <ResponsiveImage
                    image={hero.image}
                    sizes={IMAGE_SIZES.fullWidth}
                    priority={priority}
                    className="absolute inset-0 z-0 h-full w-full object-cover"
                    cmsAttributes={cms.field('image')}
                />
            )}
            <div className="absolute inset-0 bg-site-primary/70 z-10" aria-hidden />
            <HeroContent title={hero.title} subtitle={hero.subtitle} callToAction={hero.callToAction}>
                {hero.body && (
                    <div {...cms.field('body')}>
                        <RichText text={hero.body} paragraphClassName="text-xl mb-8 max-w-3xl mx-auto" />
                    </div>
                )}
            </HeroContent>
        </section>
    );
};
