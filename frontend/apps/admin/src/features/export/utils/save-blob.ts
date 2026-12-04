/** Long enough for every browser to have started reading the blob before its URL is released. */
const REVOKE_DELAY_MS = 10_000;

/**
 * Saves a blob as a download under `fileName`: an object URL on a temporary, never-rendered anchor
 * with `download`, clicked once and removed again.
 */
export const saveBlob = (blob: Blob, fileName: string): void => {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.hidden = true;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
};
