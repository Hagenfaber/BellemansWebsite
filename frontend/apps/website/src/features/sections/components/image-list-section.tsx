import { cn } from '@brickhouse/ui/utils';
import { ResponsiveImage } from '@/components/media';
import { IMAGE_SIZES, type ImageSizes } from '@/lib/media/responsive-image';
import { useCmsAttributes } from '@/lib/preview/use-cms-attributes';
import type { SectionProps } from '../types';
import { readImageList } from '../utils/section-readers';
import { SECTION_SUBTITLE_CLASSES, SECTION_TITLE_CLASSES } from '../utils/section-styles';
import { ImageListItem } from './image-list-item';

type VariantClasses = {
    image: string;
    sizes: ImageSizes;
    text: string;
    list: string;
    conclusion: string;
    note: string;
};

/** Points with icons beside a half-width image (about page); numbered steps beside a one-third image (teams). */
const VARIANTS: Readonly<Record<'icons' | 'steps', VariantClasses>> = {
    icons: {
        image: 'max-h-[70%] rounded shadow-xl',
        sizes: IMAGE_SIZES.half,
        text: 'md:flex flex-col flex-1 justify-center items-center',
        list: 'space-y-6 max-w-3xl mx-auto',
        conclusion: 'mt-8 text-site-text text-lg max-w-3xl mx-auto',
        note: 'mt-4 text-site-text text-lg max-w-3xl mx-auto',
    },
    steps: {
        image: 'shadow-xl rounded',
        sizes: IMAGE_SIZES.third,
        text: 'md:flex flex-col justify-center items-center md:flex-2',
        list: 'space-y-8 max-w-full sm:max-w-[85%] md:max-w-[60%] flex flex-col items-center mx-auto',
        conclusion: 'mt-12 text-center text-site-text text-xl',
        note: 'mt-4 text-center text-site-text text-xl',
    },
};

export const ImageListSection = ({ section }: SectionProps) => {
    const list = readImageList(section.values);
    const cms = useCmsAttributes();
    const variant = VARIANTS[list.variant];

    return (
        <section className="py-20 px-4 bg-white">
            <div
                className={cn(
                    'container mx-auto flex flex-col gap-10 h-full',
                    list.imagePosition === 'right' ? 'md:flex-row-reverse' : 'md:flex-row',
                )}
            >
                <div className={'md:flex flex-1 justify-center items-center'}>
                    {list.image && (
                        <ResponsiveImage
                            image={list.image}
                            sizes={variant.sizes}
                            className={variant.image}
                            cmsAttributes={cms.field('image')}
                        />
                    )}
                </div>
                <div className={variant.text}>
                    {list.title && (
                        <h2
                            className={cn(SECTION_TITLE_CLASSES, list.subtitle ? 'mb-6' : 'mb-12')}
                            {...cms.field('title')}
                        >
                            {list.title}
                        </h2>
                    )}
                    {list.subtitle && (
                        <h3 className={SECTION_SUBTITLE_CLASSES} {...cms.field('subtitle')}>
                            {list.subtitle}
                        </h3>
                    )}
                    <div className={variant.list}>
                        {list.items.map((item, index) => (
                            <ImageListItem key={item.id} item={item} variant={list.variant} number={index + 1} />
                        ))}
                    </div>
                    {list.conclusion && (
                        <p className={variant.conclusion} {...cms.field('conclusion')}>
                            {list.conclusion}
                        </p>
                    )}
                    {list.note && (
                        <p className={variant.note} {...cms.field('note')}>
                            {list.note}
                        </p>
                    )}
                </div>
            </div>
        </section>
    );
};
