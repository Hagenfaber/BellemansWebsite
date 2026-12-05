import { z } from 'zod';

/** `/blog?blog=<page id>`: the list filtered on one blog page; anything malformed shows every post. */
export const blogSearchSchema = z.object({
    blog: z.string().optional().catch(undefined),
});

export type BlogSearch = z.infer<typeof blogSearchSchema>;
