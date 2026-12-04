import type { components } from '@generated/schema';
import { resolvePublicApiUrl } from './public-api-url';

export type ContactRequestBody = components['schemas']['ContactRequestBody'];

/** A request the API does not answer within this time counts as a failed submission. */
const REQUEST_TIMEOUT_MS = 10_000;

export type ContactApiResponse = { status: number; body: unknown } | { status: 'network-error' };

const readBody = async (response: Response): Promise<unknown> => {
    try {
        return await response.json();
    } catch {
        return undefined;
    }
};

/**
 * `POST /api/contact-requests` with the visitor's IP in `X-Forwarded-For`, so the Public API rate-limits per
 * visitor rather than per website server. Never logs the submitted personal data.
 */
export const postContactRequest = async (
    body: ContactRequestBody,
    clientIp: string | undefined,
): Promise<ContactApiResponse> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (clientIp) {
        headers['X-Forwarded-For'] = clientIp;
    }

    try {
        const response = await fetch(`${resolvePublicApiUrl()}/api/contact-requests`, {
            method: 'POST',
            headers,
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });
        return { status: response.status, body: await readBody(response) };
    } catch (error) {
        console.error(
            `[public-api] POST /api/contact-requests failed: ${error instanceof Error ? error.message : error}`,
        );
        return { status: 'network-error' };
    }
};
