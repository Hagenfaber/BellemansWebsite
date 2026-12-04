import { createFileRoute } from '@tanstack/react-router';
import { sitemapResponse } from '@/lib/seo/seo-responses.server';

export const Route = createFileRoute('/sitemap.xml')({
    server: {
        handlers: {
            GET: () => sitemapResponse(),
        },
    },
});
