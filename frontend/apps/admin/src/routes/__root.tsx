import { Toaster } from '@brickhouse/ui/ui/sonner';
import { QueryClientProvider } from '@tanstack/react-query';
import { createRootRouteWithContext, HeadContent, Scripts, useRouter } from '@tanstack/react-router';
import { type PropsWithChildren, useEffect } from 'react';
import { uiLocale } from '@/lib/i18n';
import { APP_TEXT } from '@/lib/ui-text';
import type { RouterContext } from '@/router-context';
import appCss from '../styles.css?url';

const FAVICON_PATH = '/favicon.svg';

/**
 * SPA mode: the build prerenders this shell into index.html, and everything below it renders in the
 * browser. The BFF serves that file for every path that is not /api, /bff or a static asset.
 */
export const Route = createRootRouteWithContext<RouterContext>()({
    ssr: false,
    head: () => ({
        meta: [
            { charSet: 'utf-8' },
            { name: 'viewport', content: 'width=device-width, initial-scale=1' },
            { name: 'robots', content: 'noindex, nofollow' },
            { title: APP_TEXT.title },
        ],
        links: [
            { rel: 'stylesheet', href: appCss },
            { rel: 'icon', type: 'image/svg+xml', href: FAVICON_PATH },
        ],
    }),
    shellComponent: RootDocument,
});

function RootDocument({ children }: PropsWithChildren) {
    const { queryClient } = useRouter().options.context;
    // React keeps the prerendered attribute on hydration, so the chosen UI language is set here.
    useEffect(() => {
        document.documentElement.lang = uiLocale();
    }, []);

    return (
        // The shell is prerendered in the default UI language; a user who chose another one gets their
        // own `lang` and texts on the client, which is expected, not a hydration error.
        <html lang={uiLocale()} suppressHydrationWarning>
            <head>
                <HeadContent />
            </head>
            <body>
                <QueryClientProvider client={queryClient}>
                    {children}
                    <Toaster position="bottom-right" closeButton />
                </QueryClientProvider>
                <Scripts />
            </body>
        </html>
    );
}
