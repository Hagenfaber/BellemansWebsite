import { CONTACT_FORM_TEXT_FIELDS, type ContactFormTexts } from '../types/contact-form-texts';

export const CONTACT_FIELDS = ['name', 'email', 'phone', 'message'] as const;

export type ContactField = (typeof CONTACT_FIELDS)[number];

/** Field → stable validation keys, e.g. `{ email: ['contact.email.invalid'] }`. */
export type FieldValidationKeys = Partial<Record<ContactField, string[]>>;

export type ContactSubmitResult =
    | { kind: 'sent' }
    | { kind: 'invalid'; fields: FieldValidationKeys }
    | { kind: 'rate-limited' }
    | { kind: 'failed' };

const HTTP_ACCEPTED = 202;
const HTTP_BAD_REQUEST = 400;
const HTTP_TOO_MANY_REQUESTS = 429;
const FAILED: ContactSubmitResult = { kind: 'failed' };

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

const isContactField = (value: string): value is ContactField => CONTACT_FIELDS.some((field) => field === value);

/** `contact.email.invalid` → `email`; keys of other forms or fields are ignored. */
const fieldOfKey = (key: string): ContactField | undefined => {
    const [scope, field] = key.split('.');
    if (scope !== 'contact' || !field || !isContactField(field)) {
        return undefined;
    }

    return field;
};

const addKey = (fields: FieldValidationKeys, key: unknown): FieldValidationKeys => {
    const field = typeof key === 'string' ? fieldOfKey(key) : undefined;
    if (!field) {
        return fields;
    }

    return { ...fields, [field]: [...(fields[field] ?? []), key as string] };
};

/** `validationKeys` as the contract's map (field → keys) or as a flat list of keys. */
export const parseValidationKeys = (body: unknown): FieldValidationKeys => {
    const raw = isRecord(body) ? body.validationKeys : undefined;
    if (Array.isArray(raw)) {
        return raw.reduce<FieldValidationKeys>(addKey, {});
    }

    if (!isRecord(raw)) {
        return {};
    }

    return Object.values(raw)
        .flatMap((keys) => (Array.isArray(keys) ? keys : []))
        .reduce<FieldValidationKeys>(addKey, {});
};

/** The outcome of `POST /api/contact-requests` for the form; any unexpected answer counts as a failure. */
export const mapContactResponse = (status: number, body: unknown): ContactSubmitResult => {
    if (status === HTTP_ACCEPTED) {
        return { kind: 'sent' };
    }

    if (status === HTTP_TOO_MANY_REQUESTS) {
        return { kind: 'rate-limited' };
    }

    if (status !== HTTP_BAD_REQUEST) {
        return FAILED;
    }

    const fields = parseValidationKeys(body);
    if (Object.keys(fields).length === 0) {
        return FAILED;
    }

    return { kind: 'invalid', fields };
};

type ErrorTextName = Extract<keyof ContactFormTexts, `${string}Error`>;

/** `contact.<field>.<rule>` → the `<field><Rule>Error` text of the form section. */
const errorTextName = (key: string): ErrorTextName | undefined => {
    const [, field, rule] = key.split('.');
    if (!field || !rule) {
        return undefined;
    }

    const name = `${field}${rule.charAt(0).toUpperCase()}${rule.slice(1)}Error`;
    return CONTACT_FORM_TEXT_FIELDS.find((known): known is ErrorTextName => known === name);
};

/** The Dutch error of a field from its first validation key, or the general field error. */
export const fieldErrorText = (keys: readonly string[] | undefined, texts: ContactFormTexts): string | undefined => {
    const key = keys?.[0];
    if (!key) {
        return undefined;
    }

    const name = errorTextName(key);
    return (name && texts[name]) || texts.invalidFieldError;
};
