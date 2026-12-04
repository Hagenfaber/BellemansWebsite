import { cn } from '@brickhouse/ui/utils';
import { type PropsWithChildren, type ReactNode, useId } from 'react';

type DetailSectionProps = PropsWithChildren<{
    title: string;
    /** Shown next to the heading, such as a status badge. */
    aside?: ReactNode;
    className?: string;
}>;

/** A titled part of the message sheet; the heading names the section for screen readers. */
export const DetailSection = ({ title, aside, className, children }: DetailSectionProps) => {
    const headingId = useId();

    return (
        <section aria-labelledby={headingId} className={cn('grid min-w-0 grid-cols-1 gap-2', className)}>
            <div className="flex flex-wrap items-center gap-2">
                <h3 id={headingId} className="text-sm font-semibold text-primary">
                    {title}
                </h3>
                {aside}
            </div>
            {children}
        </section>
    );
};
