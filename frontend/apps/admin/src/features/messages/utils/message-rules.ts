/** Messages per page of the list. */
export const PAGE_SIZE = 25;

/** `ContactRequests:RetentionDays` defaults to 90 when the API does not report it. */
export const DEFAULT_RETENTION_DAYS = 90;

/** How often the dashboard alert asks for the failed and pending counts. */
export const SUMMARY_REFETCH_INTERVAL_MS = 60_000;

/** While an open message waits for delivery; the dispatcher runs every 10 seconds. */
export const DETAIL_PENDING_REFETCH_INTERVAL_MS = 10_000;

/** While the list shows a message that waits for delivery. */
export const LIST_PENDING_REFETCH_INTERVAL_MS = 30_000;

/** Characters of a provider response shown before "Volledig tonen". */
export const RESPONSE_PREVIEW_LENGTH = 200;
