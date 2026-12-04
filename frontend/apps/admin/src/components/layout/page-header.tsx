import type { PropsWithChildren, ReactNode } from 'react';

type PageHeaderProps = PropsWithChildren<{
    title: string;
    description?: ReactNode;
}>;

/** A page's one `h1`, its introduction, and room for actions on the right. */
export const PageHeader = ({ title, description, children }: PageHeaderProps) => (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-3xl space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight text-primary sm:text-3xl">{title}</h1>
            {description && <div className="text-sm text-muted-foreground">{description}</div>}
        </div>
        {children && <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div>}
    </header>
);
