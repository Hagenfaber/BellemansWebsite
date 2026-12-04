import { cn } from '@brickhouse/ui/utils';
import { CheckCircle } from 'lucide-react';
import { useCmsAttributes } from '@/lib/preview/use-cms-attributes';
import type { SectionProps } from '../types';
import { readCheckList } from '../utils/section-readers';
import { BACKGROUND_CLASSES, SECTION_TITLE_CLASSES } from '../utils/section-styles';

export const CheckListSection = ({ section }: SectionProps) => {
    const list = readCheckList(section.values);
    const cms = useCmsAttributes();

    return (
        <section className={cn('py-20 px-4', BACKGROUND_CLASSES[list.background])}>
            <div className="container mx-auto">
                {list.title && (
                    <h2 className={cn(SECTION_TITLE_CLASSES, 'mb-8')} {...cms.field('title')}>
                        {list.title}
                    </h2>
                )}
                {list.intro && (
                    <p className="text-lg text-center text-site-text mb-12" {...cms.field('intro')}>
                        {list.intro}
                    </p>
                )}
                <div className="space-y-6">
                    {list.items.map((item) => (
                        <div key={item.id} className="flex items-start" {...cms.item(item.id)}>
                            <CheckCircle className="w-6 h-6 text-site-accent mr-4 shrink-0 mt-1" />
                            <p className="text-site-text" {...cms.field('text')}>
                                {item.text}
                            </p>
                        </div>
                    ))}
                </div>
                {list.conclusion && (
                    <p className="mt-12 text-center text-site-text font-semibold" {...cms.field('conclusion')}>
                        {list.conclusion}
                    </p>
                )}
            </div>
        </section>
    );
};
