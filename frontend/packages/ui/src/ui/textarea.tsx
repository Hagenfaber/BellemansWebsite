import type { Ref, TextareaHTMLAttributes } from 'react';
import { cn } from '#/utils';

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
    ref?: Ref<HTMLTextAreaElement>;
};

export const Textarea = ({ className, ref, ...props }: TextareaProps) => (
    <textarea
        data-slot="textarea"
        className={cn(
            'flex min-h-16 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm leading-relaxed shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive',
            className,
        )}
        ref={ref}
        {...props}
    />
);
