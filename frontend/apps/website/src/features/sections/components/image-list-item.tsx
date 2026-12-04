import { cn } from '@brickhouse/ui/utils';
import { useCmsAttributes } from '@/lib/preview/use-cms-attributes';
import { findSectionIcon } from '../utils/section-icons';

type ImageListItemProps = {
    item: { id: string; icon: string; text: string };
    variant: 'icons' | 'steps';
    number: number;
};

/** One point: an icon in a green circle, or the step number in a green circle. */
export const ImageListItem = ({ item, variant, number }: ImageListItemProps) => {
    const cms = useCmsAttributes();
    const Icon = findSectionIcon(item.icon);
    const isStep = variant === 'steps';

    return (
        <div className={cn('flex', isStep ? 'items-center' : 'items-start')} {...cms.item(item.id)}>
            {isStep && (
                <div className="bg-site-accent text-site-primary font-bold rounded-full w-8 h-8 flex items-center justify-center mr-4 shrink-0">
                    {number}
                </div>
            )}
            {!isStep && Icon && (
                <div className="bg-site-accent rounded-full p-2 mr-4 shrink-0">
                    <Icon className="w-6 h-6 text-site-primary" />
                </div>
            )}
            <p className="text-site-text text-lg" {...cms.field('text')}>
                {item.text}
            </p>
        </div>
    );
};
