import { RichText } from '@/components/content';
import { ResponsiveImage } from '@/components/media';
import { IMAGE_SIZES } from '@/lib/media/responsive-image';
import { useCmsAttributes } from '@/lib/preview/use-cms-attributes';
import type { readImageHero } from '../utils/section-readers';
import { SectionButton } from './section-button';

type ImageHeroSplitProps = {
    hero: ReturnType<typeof readImageHero>;
    priority: boolean;
};

/** Dark hero with the image on the left and the page title and text on the right (the about page). */
export const ImageHeroSplit = ({ hero, priority }: ImageHeroSplitProps) => {
    const cms = useCmsAttributes();

    return (
        <section className="py-20 px-4 bg-site-primary text-white">
            <div className="container relative mx-auto flex flex-col md:flex-row gap-10 h-full">
                <div className={'md:flex flex-1 justify-center items-center'}>
                    {hero.image && (
                        <ResponsiveImage
                            image={hero.image}
                            sizes={IMAGE_SIZES.quarter}
                            priority={priority}
                            className={'max-h-full shadow-2xl rounded shadow-site-accent'}
                            cmsAttributes={cms.field('image')}
                        />
                    )}
                </div>
                <div
                    className={'relative md:bg-transparent w-full md:flex-3 rounded-b flex justify-center items-center'}
                >
                    <div className={''}>
                        <h1 className="text-2xl md:text-6xl font-bold text-site-accent mb-8" {...cms.field('title')}>
                            {hero.title}
                        </h1>
                        {hero.subtitle && (
                            <p className="text-xl md:text-2xl mb-6" {...cms.field('subtitle')}>
                                {hero.subtitle}
                            </p>
                        )}
                        <div className="mx-0 md:mx-auto text-left" {...cms.field('body')}>
                            <RichText text={hero.body} paragraphClassName="text-lg md:text-xl mb-6 last:mb-0" />
                        </div>
                        {hero.callToAction && (
                            <div className="mt-8 flex">
                                <SectionButton link={hero.callToAction} cmsAttributes={cms.field('callToAction')} />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};
