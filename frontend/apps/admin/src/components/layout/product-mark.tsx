import { cn } from '@brickhouse/ui/utils';
import { PanelsTopLeft } from 'lucide-react';

type ProductMarkProps = {
    className?: string;
};

/** The admin's own neutral mark, shown where a site has no logo yet. Decorative: the name is next to it. */
export const ProductMark = ({ className }: ProductMarkProps) => (
    <span
        aria-hidden="true"
        className={cn(
            'flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground',
            className,
        )}
    >
        <PanelsTopLeft className="size-5" />
    </span>
);
