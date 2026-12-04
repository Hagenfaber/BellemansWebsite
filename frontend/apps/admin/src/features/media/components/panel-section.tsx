import { cn } from '@brickhouse/ui/utils';
import { type PropsWithChildren, type ReactNode, useId } from 'react';

type PanelSectionProps = PropsWithChildren<{
    title: string;
    /** A line under the heading that explains the section. */
    description?: ReactNode;
    className?: string;
}>;

/** A titled part of the media detail panel; the heading names the section for screen readers. */
export const PanelSection = ({ title, description, className, children }: PanelSectionProps) => {
    const headingId = useId();

    return (
        <section aria-labelledby={headingId} className={cn('grid gap-3', className)}>
            <div className="grid gap-1">
                <h3 id={headingId} className="text-sm font-semibold text-primary">
                    {title}
                </h3>
                {description && <p className="text-xs text-muted-foreground">{description}</p>}
            </div>
            {children}
        </section>
    );
};
