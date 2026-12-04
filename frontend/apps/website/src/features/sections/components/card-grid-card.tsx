import { cn } from '@brickhouse/ui/utils';
import { useCmsAttributes } from '@/lib/preview/use-cms-attributes';
import { findSectionIcon } from '../utils/section-icons';
import type { CardGridValues } from '../utils/section-readers';

const CARD_CLASSES: Readonly<Record<CardGridValues['cardStyle'], string>> = {
    white: 'bg-white p-6 rounded-lg shadow-md',
    surface: 'bg-site-surface p-6 rounded-lg shadow-md',
    glow: 'bg-white p-6 rounded-md shadow-2xl shadow-site-accent',
};

type CardGridCardProps = {
    card: CardGridValues['items'][number];
    cardStyle: CardGridValues['cardStyle'];
    alignment: CardGridValues['alignment'];
};

export const CardGridCard = ({ card, cardStyle, alignment }: CardGridCardProps) => {
    const cms = useCmsAttributes();
    const Icon = findSectionIcon(card.icon);
    const stacked = alignment !== 'start';

    return (
        <div className={cn(CARD_CLASSES[cardStyle], stacked && 'flex flex-col')} {...cms.item(card.id)}>
            {Icon && <Icon className={cn('w-12 h-12 text-site-accent mb-4', stacked && 'self-center')} />}
            <h3
                className={cn('text-xl font-semibold text-site-text mb-2', alignment === 'center' && 'text-center')}
                {...cms.field('title')}
            >
                {card.title}
            </h3>
            {card.description && (
                <p className="text-site-text" {...cms.field('description')}>
                    {card.description}
                </p>
            )}
            {card.source && (
                <p className="text-gray-400 text-sm pt-1" {...cms.field('source')}>
                    {card.source}
                </p>
            )}
        </div>
    );
};
