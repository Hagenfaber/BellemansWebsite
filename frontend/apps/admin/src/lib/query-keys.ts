/**
 * Every query key the app uses. A mutation invalidates through these, so a key is added here before
 * the hook that uses it, never written inline.
 */
export const queryKeys = {
    session: ['session'] as const,
    siteConfig: ['site-config'] as const,
    features: ['features'] as const,
    previewToken: ['preview-token'] as const,
    contentModel: ['content-model'] as const,
    languages: {
        all: ['languages'] as const,
    },
    pages: {
        /** Every page read: the list, each page and its versions. */
        all: ['pages'] as const,
        list: ['pages', 'list'] as const,
        detail: (id: string) => ['pages', 'detail', id] as const,
        versions: (id: string) => ['pages', 'detail', id, 'versions'] as const,
        version: (id: string, number: number) => ['pages', 'detail', id, 'versions', number] as const,
    },
    globals: {
        all: ['globals'] as const,
        detail: ['globals', 'detail'] as const,
        versions: ['globals', 'versions'] as const,
        version: (number: number) => ['globals', 'versions', number] as const,
    },
    media: {
        /** Every media read: lists (any filter) and details with usages. */
        all: ['media'] as const,
        list: (filters: { kind?: string; search?: string }) => ['media', 'list', filters] as const,
        detail: (id: string) => ['media', 'detail', id] as const,
    },
    redirects: {
        all: ['redirects'] as const,
    },
    contactRequests: {
        /** Every contact request read: lists (any filter), details and the dashboard summary. */
        all: ['contact-requests'] as const,
        list: (filters: { status?: string; skip: number; take: number }) =>
            ['contact-requests', 'list', filters] as const,
        detail: (id: string) => ['contact-requests', 'detail', id] as const,
        summary: ['contact-requests', 'summary'] as const,
    },
    contactEmails: {
        /** The stored templates and every preview rendered from them. */
        all: ['contact-email-templates'] as const,
        templates: ['contact-email-templates', 'list'] as const,
        preview: (input: { kind: string; subject: string; html: string } | null) =>
            ['contact-email-templates', 'preview', input] as const,
    },
    activity: {
        all: ['activity'] as const,
        list: (limit: number) => ['activity', limit] as const,
    },
} as const;
