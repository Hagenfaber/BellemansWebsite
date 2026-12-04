import { cn } from '@brickhouse/ui/utils';
import { useCmsAttributes } from '@/lib/preview/use-cms-attributes';
import { useSite } from '@/lib/site/site-context';
import type { SectionProps } from '../types';
import { type CardGridValues, readCardGrid } from '../utils/section-readers';
import {
    BACKGROUND_CLASSES,
    backgroundStyle,
    SECTION_SUBTITLE_CLASSES,
    SECTION_TITLE_CLASSES,
} from '../utils/section-styles';
import { CardGridCard } from './card-grid-card';

const GRID_CLASSES: Readonly<Record<CardGridValues['columns'], string>> = {
    '2': 'grid grid-cols-1 md:grid-cols-2 gap-8',
    '3': 'grid grid-cols-1 md:grid-cols-3 gap-8',
    '4': 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8',
};

const INTRO_CLASSES = 'text-lg text-center text-site-text mb-12 max-w-3xl mx-auto';

export const CardGridSection = ({ section }: SectionProps) => {
    const grid = readCardGrid(section.values);
    const cms = useCmsAttributes();
    const { globals } = useSite();
    const hasLead = Boolean(grid.subtitle || grid.intro || grid.introHighlight);

    return (
        <section
            className={cn('py-20 px-4', BACKGROUND_CLASSES[grid.background])}
            style={backgroundStyle(grid.background, globals.patternImage)}
        >
            <div className="container mx-auto">
                {grid.title && (
                    <h2 className={cn(SECTION_TITLE_CLASSES, hasLead ? 'mb-6' : 'mb-12')} {...cms.field('title')}>
                        {grid.title}
                    </h2>
                )}
                {grid.subtitle && (
                    <h3 className={SECTION_SUBTITLE_CLASSES} {...cms.field('subtitle')}>
                        {grid.subtitle}
                    </h3>
                )}
                {grid.intro && (
                    <p className={INTRO_CLASSES} {...cms.field('intro')}>
                        {grid.intro}
                    </p>
                )}
                {grid.introHighlight && (
                    <p className={cn(INTRO_CLASSES, 'font-semibold')} {...cms.field('introHighlight')}>
                        {grid.introHighlight}
                    </p>
                )}
                <div className={GRID_CLASSES[grid.columns]}>
                    {grid.items.map((card) => (
                        <CardGridCard key={card.id} card={card} cardStyle={grid.cardStyle} alignment={grid.alignment} />
                    ))}
                </div>
                {grid.conclusion && (
                    <p className="mt-12 text-center text-site-text text-xl font-semibold" {...cms.field('conclusion')}>
                        {grid.conclusion}
                    </p>
                )}
            </div>
        </section>
    );
};
