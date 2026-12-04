import { createFileRoute } from '@tanstack/react-router';
import { llmsResponse } from '@/lib/seo/seo-responses.server';

export const Route = createFileRoute('/llms.txt')({
    server: {
        handlers: {
            GET: () => llmsResponse(),
        },
    },
});
