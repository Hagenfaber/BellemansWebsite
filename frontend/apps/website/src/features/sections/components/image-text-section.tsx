import { cn } from '@brickhouse/ui/utils';
import { RichText } from '@/components/content';
import { ResponsiveImage } from '@/components/media';
import { IMAGE_SIZES } from '@/lib/media/responsive-image';
import { useCmsAttributes } from '@/lib/preview/use-cms-attributes';
import type { SectionProps } from '../types';
import { readImageText } from '../utils/section-readers';
import { BACKGROUND_CLASSES, SECTION_SUBTITLE_CLASSES } from '../utils/section-styles';
import { SectionButton } from './section-button';

export const ImageTextSection = ({ section }: SectionProps) => {
    const block = readImageText(section.values);
    const cms = useCmsAttributes();

    return (
        <section className={cn('py-20 px-4', BACKGROUND_CLASSES[block.background])}>
            <div
                className={cn(
                    'container mx-auto flex flex-col gap-10 items-center',
                    block.imagePosition === 'right' ? 'md:flex-row-reverse' : 'md:flex-row',
                )}
            >
                <div className="flex-1">
                    {block.image && (
                        <ResponsiveImage
                            image={block.image}
                            sizes={IMAGE_SIZES.half}
                            className="w-full h-auto max-h-[32rem] object-cover rounded shadow-xl"
                            cmsAttributes={cms.field('image')}
                        />
                    )}
                </div>
                <div className="flex-1 text-site-text">
                    {block.title && (
                        <h2 className="text-3xl font-bold mb-6" {...cms.field('title')}>
                            {block.title}
                        </h2>
                    )}
                    {block.subtitle && (
                        <h3 className={cn(SECTION_SUBTITLE_CLASSES, 'text-left')} {...cms.field('subtitle')}>
                            {block.subtitle}
                        </h3>
                    )}
                    {block.body && (
                        <div className="space-y-4" {...cms.field('body')}>
                            <RichText text={block.body} paragraphClassName="text-lg" />
                        </div>
                    )}
                    {block.callToAction && (
                        <div className="mt-8 flex">
                            <SectionButton link={block.callToAction} cmsAttributes={cms.field('callToAction')} />
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};
