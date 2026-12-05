import { createFileRoute } from '@tanstack/react-router';
import { indexNowKeyResponse } from '@/lib/seo/seo-responses.server';

export const Route = createFileRoute('/indexnow-key.txt')({
    server: {
        handlers: {
            GET: () => indexNowKeyResponse(),
        },
    },
});
