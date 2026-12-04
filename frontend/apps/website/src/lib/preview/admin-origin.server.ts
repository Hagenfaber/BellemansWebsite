/** Where the admin app runs locally; it embeds the preview in an iframe. */
export const DEFAULT_ADMIN_URL = 'http://localhost:3001';

/** The admin's origin from `ADMIN_URL`: the only frame ancestor and postMessage partner of the preview. */
export const getAdminOrigin = (env: NodeJS.ProcessEnv = process.env): string =>
    new URL(env.ADMIN_URL || DEFAULT_ADMIN_URL).origin;
