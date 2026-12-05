/** The Admin API's limits for a template's subject and html (the html holds data-URI images). */
export const SUBJECT_MAX_LENGTH = 200;
export const HTML_MAX_LENGTH = 200_000;

/** The preview is rendered on the server once typing has paused this long. */
export const PREVIEW_DELAY_MS = 500;

/** Previews of earlier input are kept only briefly: each can hold 200 000 characters of html. */
export const PREVIEW_GC_TIME_MS = 30_000;
