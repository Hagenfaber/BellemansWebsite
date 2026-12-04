import type { PropsWithChildren } from 'react';
import { NAVIGATION_TEXT } from '../utils/navigation-text';
import { AppHeader } from './app-header';
import { AppNav } from './app-nav';

const MAIN_ID = 'main';

/** The authenticated layout: header, the sidebar from the large breakpoint up, and the page. */
export const AppShell = ({ children }: PropsWithChildren) => (
    <div className="min-h-screen bg-background">
        <a
            href={`#${MAIN_ID}`}
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-primary"
        >
            {NAVIGATION_TEXT.skipToContent}
        </a>
        <AppHeader />
        <div className="mx-auto flex max-w-screen-2xl gap-6 px-4 py-6">
            <aside className="hidden w-56 shrink-0 lg:block">
                <div className="sticky top-6 rounded-xl border border-primary/10 bg-card p-2 shadow-sm">
                    <AppNav tone="light" />
                </div>
            </aside>
            <main id={MAIN_ID} tabIndex={-1} className="min-w-0 flex-1 space-y-6 focus:outline-none">
                {children}
            </main>
        </div>
    </div>
);
