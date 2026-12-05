import { createFileRoute } from '@tanstack/react-router';
import { feedResponse } from '@/lib/seo/seo-responses.server';

/** The default language's RSS feed. */
export const Route = createFileRoute('/rss.xml')({
    server: {
        handlers: {
            GET: () => feedResponse(),
        },
    },
});
