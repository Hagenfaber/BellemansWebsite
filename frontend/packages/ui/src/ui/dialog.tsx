import { Close, Content, Description, Overlay, Portal, Root, Title, Trigger } from '@radix-ui/react-dialog';
import { Cross2Icon } from '@radix-ui/react-icons';
import type { ComponentProps } from 'react';
import { cn } from '#/utils';

export const Dialog = Root;

export const DialogTrigger = Trigger;

export const DialogClose = Close;

export const DialogOverlay = ({ className, ...props }: ComponentProps<typeof Overlay>) => (
    <Overlay
        data-slot="dialog-overlay"
        className={cn(
            'fixed inset-0 z-50 bg-primary/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
            className,
        )}
        {...props}
    />
);

type DialogContentProps = ComponentProps<typeof Content> & {
    /** Screen-reader text of the close button; the consuming app supplies it in its own language. Omit to hide the button. */
    closeLabel?: string;
};

export const DialogContent = ({ className, children, closeLabel, ...props }: DialogContentProps) => (
    <Portal>
        <DialogOverlay />
        <Content
            data-slot="dialog-content"
            className={cn(
                'fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl border border-primary/10 bg-card p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:max-w-lg',
                className,
            )}
            {...props}
        >
            {children}
            {closeLabel && (
                <Close className="absolute top-4 right-4 rounded-sm opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <Cross2Icon className="size-4" />
                    <span className="sr-only">{closeLabel}</span>
                </Close>
            )}
        </Content>
    </Portal>
);

export const DialogHeader = ({ className, ...props }: ComponentProps<'div'>) => (
    <div data-slot="dialog-header" className={cn('flex flex-col gap-2 text-left', className)} {...props} />
);

export const DialogFooter = ({ className, ...props }: ComponentProps<'div'>) => (
    <div
        data-slot="dialog-footer"
        className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)}
        {...props}
    />
);

export const DialogTitle = ({ className, ...props }: ComponentProps<typeof Title>) => (
    <Title
        data-slot="dialog-title"
        className={cn('text-lg font-semibold leading-none text-primary', className)}
        {...props}
    />
);

export const DialogDescription = ({ className, ...props }: ComponentProps<typeof Description>) => (
    <Description data-slot="dialog-description" className={cn('text-sm text-muted-foreground', className)} {...props} />
);
