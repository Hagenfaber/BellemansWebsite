import { RichText } from '@/components/content';
import { ResponsiveImage } from '@/components/media';
import { IMAGE_SIZES } from '@/lib/media/responsive-image';
import { useCmsAttributes } from '@/lib/preview/use-cms-attributes';
import { useSite } from '@/lib/site/site-context';
import type { SectionProps } from '../types';
import { readImageCard } from '../utils/section-readers';
import { backgroundStyle, SECTION_TITLE_CLASSES } from '../utils/section-styles';
import { ImageCardBullet } from './image-card-bullet';

export const ImageCardSection = ({ section }: SectionProps) => {
    const card = readImageCard(section.values);
    const cms = useCmsAttributes();
    const { globals } = useSite();

    return (
        <section className="py-20 px-4 bg-white" style={backgroundStyle('pattern', globals.patternImage)}>
            <div className={'container mx-auto flex flex-row gap-10 h-full'}>
                <div className={'hidden md:flex flex-1 justify-center items-center'}>
                    {card.image && (
                        <ResponsiveImage
                            image={card.image}
                            sizes={IMAGE_SIZES.quarter}
                            className={'max-h-full shadow-2xl rounded shadow-site-accent'}
                            cmsAttributes={cms.field('image')}
                        />
                    )}
                </div>

                <div className="bg-white p-6 rounded shadow-2xl shadow-site-accent flex-3">
                    <h2 className={`${SECTION_TITLE_CLASSES} mb-8`} {...cms.field('title')}>
                        {card.title}
                    </h2>
                    {card.quote && (
                        <p className="text-xl text-center text-site-text mb-12 italic" {...cms.field('quote')}>
                            {card.quote}
                        </p>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {card.items.map((item) => (
                            <div key={item.id} className="flex items-start" {...cms.item(item.id)}>
                                <ImageCardBullet image={card.bulletImage} />
                                <p className="text-site-text" {...cms.field('text')}>
                                    {item.text}
                                </p>
                            </div>
                        ))}
                    </div>
                    {card.body && (
                        <div className="mt-12 space-y-4" {...cms.field('body')}>
                            <RichText text={card.body} paragraphClassName="text-center text-site-text" />
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};
