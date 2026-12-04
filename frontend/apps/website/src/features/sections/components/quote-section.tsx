import { cn } from '@brickhouse/ui/utils';
import { ResponsiveImage } from '@/components/media';
import { IMAGE_SIZES } from '@/lib/media/responsive-image';
import { useCmsAttributes } from '@/lib/preview/use-cms-attributes';
import type { SectionProps } from '../types';
import { readQuote } from '../utils/section-readers';
import { BACKGROUND_CLASSES } from '../utils/section-styles';

/** A testimonial: the quote large and italic, with an optional round portrait and the person's name and role. */
export const QuoteSection = ({ section }: SectionProps) => {
    const quote = readQuote(section.values);
    const cms = useCmsAttributes();
    const isDark = quote.background === 'primary';

    return (
        <section className={cn('py-20 px-4', BACKGROUND_CLASSES[quote.background])}>
            <figure className={cn('container mx-auto max-w-3xl text-center', !isDark && 'text-site-text')}>
                {quote.image && (
                    <ResponsiveImage
                        image={quote.image}
                        sizes={IMAGE_SIZES.portrait}
                        className="mx-auto mb-6 h-24 w-24 rounded-full object-cover shadow-md"
                        cmsAttributes={cms.field('image')}
                    />
                )}
                <blockquote className="text-2xl italic" {...cms.field('quote')}>
                    “{quote.quote}”
                </blockquote>
                {(quote.author || quote.role) && (
                    <figcaption className="mt-6">
                        <span className="block font-semibold" {...cms.field('author')}>
                            {quote.author}
                        </span>
                        <span
                            className={cn('block text-sm', isDark ? 'text-site-muted' : 'text-gray-500')}
                            {...cms.field('role')}
                        >
                            {quote.role}
                        </span>
                    </figcaption>
                )}
            </figure>
        </section>
    );
};
