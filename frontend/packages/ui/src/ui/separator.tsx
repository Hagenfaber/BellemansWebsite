import { Root } from '@radix-ui/react-separator';
import type { ComponentProps } from 'react';
import { cn } from '#/utils';

export const Separator = ({
    className,
    orientation = 'horizontal',
    decorative = true,
    ...props
}: ComponentProps<typeof Root>) => (
    <Root
        data-slot="separator"
        decorative={decorative}
        orientation={orientation}
        className={cn(
            'shrink-0 bg-primary/10 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px',
            className,
        )}
        {...props}
    />
);
