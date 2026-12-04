import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from '@radix-ui/react-icons';
import {
    Content,
    Group,
    Icon,
    Item,
    ItemIndicator,
    ItemText,
    Label,
    Portal,
    Root,
    ScrollDownButton,
    ScrollUpButton,
    Separator,
    Trigger,
    Value,
    Viewport,
} from '@radix-ui/react-select';
import type { ComponentProps } from 'react';
import { cn } from '#/utils';

export const Select = Root;

export const SelectGroup = Group;

export const SelectValue = Value;

export const SelectTrigger = ({ className, children, ...props }: ComponentProps<typeof Trigger>) => (
    <Trigger
        data-slot="select-trigger"
        className={cn(
            'flex h-9 w-full items-center justify-between gap-2 whitespace-nowrap rounded-md border border-input bg-card px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-[placeholder]:text-muted-foreground [&>span]:line-clamp-1',
            className,
        )}
        {...props}
    >
        {children}
        <Icon asChild>
            <ChevronDownIcon className="size-4 opacity-60" />
        </Icon>
    </Trigger>
);

export const SelectContent = ({
    className,
    children,
    position = 'popper',
    ...props
}: ComponentProps<typeof Content>) => (
    <Portal>
        <Content
            data-slot="select-content"
            className={cn(
                'relative z-50 max-h-(--radix-select-content-available-height) min-w-[8rem] overflow-y-auto overflow-x-hidden rounded-md border border-primary/15 bg-popover text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
                position === 'popper' && 'data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1',
                className,
            )}
            position={position}
            {...props}
        >
            <ScrollUpButton className="flex cursor-default items-center justify-center py-1">
                <ChevronUpIcon className="size-4" />
            </ScrollUpButton>
            <Viewport
                className={cn(
                    'p-1',
                    position === 'popper' &&
                        'h-(--radix-select-trigger-height) w-full min-w-(--radix-select-trigger-width) scroll-my-1',
                )}
            >
                {children}
            </Viewport>
            <ScrollDownButton className="flex cursor-default items-center justify-center py-1">
                <ChevronDownIcon className="size-4" />
            </ScrollDownButton>
        </Content>
    </Portal>
);

export const SelectLabel = ({ className, ...props }: ComponentProps<typeof Label>) => (
    <Label className={cn('px-2 py-1.5 text-xs text-muted-foreground', className)} {...props} />
);

export const SelectItem = ({ className, children, ...props }: ComponentProps<typeof Item>) => (
    <Item
        data-slot="select-item"
        className={cn(
            'relative flex w-full cursor-default select-none items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-none focus:bg-accent focus:text-primary data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
            className,
        )}
        {...props}
    >
        <span className="absolute right-2 flex size-3.5 items-center justify-center">
            <ItemIndicator>
                <CheckIcon className="size-4" />
            </ItemIndicator>
        </span>
        <ItemText>{children}</ItemText>
    </Item>
);

export const SelectSeparator = ({ className, ...props }: ComponentProps<typeof Separator>) => (
    <Separator className={cn('-mx-1 my-1 h-px bg-primary/10', className)} {...props} />
);
