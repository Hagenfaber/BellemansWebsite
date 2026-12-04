import { cn } from '@brickhouse/ui/utils';
import { ChevronDown } from 'lucide-react';
import { RichText } from '@/components/content';
import { useCmsAttributes } from '@/lib/preview/use-cms-attributes';
import type { SectionProps } from '../types';
import { readFaq } from '../utils/section-readers';
import { BACKGROUND_CLASSES, SECTION_TITLE_CLASSES } from '../utils/section-styles';

/** Questions that open on click (native details/summary, no script); the page head adds FAQPage JSON-LD. */
export const FaqSection = ({ section }: SectionProps) => {
    const faq = readFaq(section.values);
    const cms = useCmsAttributes();

    return (
        <section className={cn('py-20 px-4', BACKGROUND_CLASSES[faq.background])}>
            <div className="container mx-auto max-w-3xl">
                {faq.title && (
                    <h2 className={cn(SECTION_TITLE_CLASSES, 'mb-6')} {...cms.field('title')}>
                        {faq.title}
                    </h2>
                )}
                {faq.intro && (
                    <p className="text-lg text-center text-site-text mb-12" {...cms.field('intro')}>
                        {faq.intro}
                    </p>
                )}
                <div className="space-y-4">
                    {faq.items.map((item) => (
                        <details
                            key={item.id}
                            className="group bg-white rounded-lg shadow-md p-6 text-site-text"
                            {...cms.item(item.id)}
                        >
                            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xl font-semibold">
                                <span {...cms.field('question')}>{item.question}</span>
                                <ChevronDown className="h-5 w-5 shrink-0 text-site-text transition-transform group-open:rotate-180" />
                            </summary>
                            <div className="mt-4 space-y-4" {...cms.field('answer')}>
                                <RichText text={item.answer} />
                            </div>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
};
