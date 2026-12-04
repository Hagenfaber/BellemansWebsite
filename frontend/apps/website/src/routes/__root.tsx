import { createRootRoute, HeadContent, Scripts } from '@tanstack/react-router';
import type { PropsWithChildren } from 'react';
import { useDocumentSettings } from '@/lib/site/use-document-settings';
import appCss from '../styles.css?url';

/** The product shell: favicon, analytics and everything site-specific come from the page routes' heads. */
export const Route = createRootRoute({
    head: () => ({
        meta: [{ charSet: 'utf-8' }, { name: 'viewport', content: 'width=device-width, initial-scale=1.0' }],
        links: [{ rel: 'stylesheet', href: appCss }],
    }),
    shellComponent: RootDocument,
});

function RootDocument({ children }: PropsWithChildren) {
    const { language, style } = useDocumentSettings();

    return (
        <html lang={language} style={style}>
            <head>
                <HeadContent />
            </head>
            <body>
                {children}
                <Scripts />
            </body>
        </html>
    );
}
