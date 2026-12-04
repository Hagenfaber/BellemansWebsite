import { z } from 'zod';

export const BUILDER_TABS = ['sections', 'seo', 'versions'] as const;
export const PREVIEW_DEVICES = ['mobile', 'tablet', 'desktop'] as const;

export type BuilderTab = (typeof BUILDER_TABS)[number];
export type PreviewDevice = (typeof PREVIEW_DEVICES)[number];

/**
 * The builder's view state in the URL: the target language, the open panel and section, and the
 * preview device. Anything unknown falls back to the default instead of failing the route.
 */
export const builderSearchSchema = z.object({
    lang: z.string().optional().catch(undefined),
    tab: z.enum(BUILDER_TABS).optional().catch(undefined),
    section: z.string().optional().catch(undefined),
    device: z.enum(PREVIEW_DEVICES).optional().catch(undefined),
});

export type BuilderSearch = z.infer<typeof builderSearchSchema>;
