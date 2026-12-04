import { isRedirectStatusCode } from './redirect-rules';
import { REDIRECTS_TEXT } from './redirects-text';

/** "301 · permanent" or "302 · tijdelijk"; any other code, which the Admin API never stores, as the bare number. */
export const redirectStatusLabel = (statusCode: number): string =>
    isRedirectStatusCode(statusCode) ? REDIRECTS_TEXT.status[statusCode] : String(statusCode);
