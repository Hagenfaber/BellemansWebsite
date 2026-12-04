import { createFileRoute } from '@tanstack/react-router';
import { robotsResponse } from '@/lib/seo/seo-responses.server';

export const Route = createFileRoute('/robots.txt')({
    server: {
        handlers: {
            GET: () => robotsResponse(),
        },
    },
});
