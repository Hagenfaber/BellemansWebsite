import { Indicator, Root } from '@radix-ui/react-progress';
import type { ComponentProps } from 'react';
import { cn } from '#/utils';

type ProgressProps = ComponentProps<typeof Root> & {
    /** Classes for the filled part, e.g. a different colour once the bar is full. */
    indicatorClassName?: string;
};

export const Progress = ({ className, indicatorClassName, value, ...props }: ProgressProps) => (
    <Root
        data-slot="progress"
        className={cn('relative h-2 w-full overflow-hidden rounded-full bg-primary/15', className)}
        // Radix derives aria-valuenow and data-state from value, so it has to reach Root as well as
        // the indicator's transform.
        value={value}
        {...props}
    >
        <Indicator
            data-slot="progress-indicator"
            className={cn('h-full w-full flex-1 bg-primary transition-all', indicatorClassName)}
            style={{ transform: `translateX(-${100 - (value ?? 0)}%)` }}
        />
    </Root>
);
