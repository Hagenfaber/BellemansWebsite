import { createFileRoute } from '@tanstack/react-router';
import { feedResponse } from '@/lib/seo/seo-responses.server';

/** The RSS feed of a non-default language, such as /en/rss.xml; any other prefix is a 404. */
export const Route = createFileRoute('/$lang/rss.xml')({
    server: {
        handlers: {
            GET: ({ params }) => feedResponse(params.lang),
        },
    },
});
