import { Toaster as Sonner, type ToasterProps } from 'sonner';

/** The toast host, styled with the brand colours. Mount it once, near the root. */
export const Toaster = (props: ToasterProps) => (
    <Sonner
        className="toaster group"
        toastOptions={{
            classNames: {
                toast: 'group toast group-[.toaster]:border-primary/20 group-[.toaster]:bg-card group-[.toaster]:text-foreground group-[.toaster]:shadow-lg',
                description: 'group-[.toast]:text-muted-foreground',
                actionButton: 'group-[.toast]:bg-primary group-[.toast]:text-primary-foreground',
                cancelButton: 'group-[.toast]:bg-muted group-[.toast]:text-muted-foreground',
            },
        }}
        {...props}
    />
);
