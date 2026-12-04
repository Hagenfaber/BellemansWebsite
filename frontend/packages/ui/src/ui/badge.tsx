import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '#/utils';

export const badgeVariants = cva(
    'inline-flex w-fit shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium [&>svg]:pointer-events-none [&>svg]:size-3',
    {
        variants: {
            variant: {
                /** Dark green: the strongest status, e.g. the default language. */
                default: 'border-transparent bg-primary text-primary-foreground',
                /** Mint with dark green text: a positive status, e.g. published. */
                accent: 'border-transparent bg-accent text-primary',
                outline: 'border-primary/30 bg-transparent text-primary',
                /** A quiet label that should not compete with the content around it. */
                muted: 'border-transparent bg-muted text-muted-foreground',
                destructive: 'border-transparent bg-destructive text-destructive-foreground',
            },
        },
        defaultVariants: {
            variant: 'default',
        },
    },
);

type BadgeProps = ComponentProps<'span'> & VariantProps<typeof badgeVariants> & { asChild?: boolean };

export const Badge = ({ className, variant, asChild = false, ...props }: BadgeProps) => {
    const Comp = asChild ? Slot : 'span';
    return <Comp data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
};
