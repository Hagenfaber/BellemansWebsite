import { Slot } from '@radix-ui/react-slot';
import type { ComponentProps } from 'react';
import { cn } from '#/utils';

export const Card = ({ className, ...props }: ComponentProps<'div'>) => (
    <div
        data-slot="card"
        className={cn(
            'flex flex-col gap-4 rounded-xl border border-primary/10 bg-card py-5 text-card-foreground shadow-sm',
            className,
        )}
        {...props}
    />
);

export const CardHeader = ({ className, ...props }: ComponentProps<'div'>) => (
    <div data-slot="card-header" className={cn('flex flex-col gap-1.5 px-5', className)} {...props} />
);

type CardTitleProps = ComponentProps<'div'> & {
    /** Render the child instead, e.g. an `h2`, so the title takes the heading level the page needs. */
    asChild?: boolean;
};

export const CardTitle = ({ className, asChild = false, ...props }: CardTitleProps) => {
    const Comp = asChild ? Slot : 'div';
    return (
        <Comp data-slot="card-title" className={cn('font-semibold leading-tight text-primary', className)} {...props} />
    );
};

export const CardDescription = ({ className, ...props }: ComponentProps<'div'>) => (
    <div data-slot="card-description" className={cn('text-sm text-muted-foreground', className)} {...props} />
);

export const CardContent = ({ className, ...props }: ComponentProps<'div'>) => (
    <div data-slot="card-content" className={cn('px-5', className)} {...props} />
);

export const CardFooter = ({ className, ...props }: ComponentProps<'div'>) => (
    <div data-slot="card-footer" className={cn('flex items-center gap-2 px-5', className)} {...props} />
);
