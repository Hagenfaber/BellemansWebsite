import { createServerFn } from '@tanstack/react-start';
import { getRequestIP, setResponseHeader } from '@tanstack/react-start/server';
import { postContactRequest } from '@/lib/api/contact-requests.server';
import { type ContactSubmitResult, mapContactResponse } from '../utils/contact-response';

export type ContactRequest = {
    name: string;
    email: string;
    phone: string;
    message: string;
    /** Honeypot: hidden from people, filled by bots; the API drops such requests silently. */
    website: string;
};

export const EMPTY_CONTACT_REQUEST: ContactRequest = { name: '', email: '', phone: '', message: '', website: '' };

/** Generous upper bounds; the Public API enforces the real limits and answers with validation keys. */
const MAX_FIELD_LENGTH = 10_000;

type SubmitInput = ContactRequest & { language: string; pagePath: string };

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

const stringField = (input: Record<string, unknown>, name: string): string => {
    const value = input[name];
    return typeof value === 'string' ? value.slice(0, MAX_FIELD_LENGTH) : '';
};

const parseSubmitInput = (input: unknown): SubmitInput => {
    if (!isRecord(input)) {
        throw new Error('Expected a contact request');
    }

    const field = (name: keyof SubmitInput) => stringField(input, name);
    return {
        name: field('name'),
        email: field('email'),
        phone: field('phone'),
        message: field('message'),
        website: field('website'),
        language: field('language'),
        pagePath: field('pagePath'),
    };
};

/**
 * The visitor's address for the API's rate limit. Only behind a trusted reverse proxy (`TRUST_PROXY=true`)
 * does the website believe an incoming X-Forwarded-For; otherwise it uses the socket address.
 */
const visitorIp = () => getRequestIP({ xForwardedFor: process.env.TRUST_PROXY === 'true' });

/** Runs on the website server: the browser posts to this same-origin RPC, never to the API itself. */
export const submitContactRequest = createServerFn({ method: 'POST' })
    .validator(parseSubmitInput)
    .handler(async ({ data }): Promise<ContactSubmitResult> => {
        setResponseHeader('Cache-Control', 'no-store');
        const response = await postContactRequest({ ...data, phone: data.phone || null }, visitorIp());
        if (response.status === 'network-error') {
            return { kind: 'failed' };
        }

        return mapContactResponse(response.status, response.body);
    });
