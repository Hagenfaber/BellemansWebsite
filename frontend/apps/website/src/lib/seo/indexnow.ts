/** IndexNow's key format: 8 to 128 letters, digits and dashes. */
const KEY_PATTERN = /^[a-zA-Z0-9-]{8,128}$/;

/**
 * The site's IndexNow key from `INDEXNOW_KEY`, which search engines fetch to verify the URLs the CMS submits
 * are the site's own (served at `/indexnow-key.txt`, the Admin API's `IndexNow:KeyPath`). Undefined when unset or not a valid key, so the file is simply not there.
 */
export const readIndexNowKey = (env: NodeJS.ProcessEnv = process.env): string | undefined => {
    const key = env.INDEXNOW_KEY?.trim();
    return key && KEY_PATTERN.test(key) ? key : undefined;
};
