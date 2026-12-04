import type { PropsWithChildren } from 'react';
import { Footer } from './footer';
import { Navigation } from './navigation';

/** Header, page body and footer around every page of a language. */
export const SiteLayout = ({ children }: PropsWithChildren) => (
    <div className="flex flex-col min-h-screen">
        <Navigation />
        <main className="flex-1 ">{children}</main>
        <Footer />
    </div>
);
