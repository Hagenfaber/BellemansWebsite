import type { PropsWithChildren } from 'react';
import { ProductMark } from '@/components/layout';

type StatusScreenProps = PropsWithChildren<{
    title: string;
    description?: string;
}>;

/** A full-page message outside the shell: signing in, a refused login, an unexpected error. */
export const StatusScreen = ({ title, description, children }: StatusScreenProps) => (
    <main className="flex min-h-screen items-center justify-center bg-primary p-6">
        <div className="w-full max-w-md space-y-4 rounded-xl bg-card p-8 shadow-lg">
            <ProductMark className="size-11" />
            <h1 className="text-xl font-semibold text-primary">{title}</h1>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
            {children}
        </div>
    </main>
);
