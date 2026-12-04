import type { ComponentProps } from 'react';
import { cn } from '#/utils';

export const Skeleton = ({ className, ...props }: ComponentProps<'div'>) => (
    <div data-slot="skeleton" className={cn('animate-pulse rounded-md bg-primary/10', className)} {...props} />
);
