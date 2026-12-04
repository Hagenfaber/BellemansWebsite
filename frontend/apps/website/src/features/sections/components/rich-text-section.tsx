import { cn } from '@brickhouse/ui/utils';
import { RichText } from '@/components/content';
import { useCmsAttributes } from '@/lib/preview/use-cms-attributes';
import type { SectionProps } from '../types';
import { readRichText } from '../utils/section-readers';
import { BACKGROUND_CLASSES, SECTION_SUBTITLE_CLASSES, SECTION_TITLE_CLASSES } from '../utils/section-styles';

export const RichTextSection = ({ section }: SectionProps) => {
    const block = readRichText(section.values);
    const cms = useCmsAttributes();

    return (
        <section className={cn('py-20 px-4', BACKGROUND_CLASSES[block.background])}>
            <div className="container mx-auto">
                {block.title && (
                    <h2 className={cn(SECTION_TITLE_CLASSES, 'mb-6')} {...cms.field('title')}>
                        {block.title}
                    </h2>
                )}
                {block.subtitle && (
                    <h3 className={SECTION_SUBTITLE_CLASSES} {...cms.field('subtitle')}>
                        {block.subtitle}
                    </h3>
                )}
                <div className="max-w-3xl mx-auto space-y-6 text-site-text" {...cms.field('body')}>
                    <RichText text={block.body} paragraphClassName="text-lg" />
                </div>
            </div>
        </section>
    );
};
