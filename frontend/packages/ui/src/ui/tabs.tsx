import { Content, List, Root, Trigger } from '@radix-ui/react-tabs';
import type { ComponentProps } from 'react';
import { cn } from '#/utils';

export const Tabs = ({ className, ...props }: ComponentProps<typeof Root>) => (
    <Root data-slot="tabs" className={cn('flex flex-col gap-3', className)} {...props} />
);

export const TabsList = ({ className, ...props }: ComponentProps<typeof List>) => (
    <List
        data-slot="tabs-list"
        className={cn(
            'inline-flex w-fit flex-wrap items-center gap-1 rounded-lg bg-muted p-1 text-muted-foreground',
            className,
        )}
        {...props}
    />
);

export const TabsTrigger = ({ className, ...props }: ComponentProps<typeof Trigger>) => (
    <Trigger
        data-slot="tabs-trigger"
        className={cn(
            'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm [&_svg]:size-4',
            className,
        )}
        {...props}
    />
);

export const TabsContent = ({ className, ...props }: ComponentProps<typeof Content>) => (
    <Content data-slot="tabs-content" className={cn('outline-none', className)} {...props} />
);
