/** `mailto:` link to a visitor's e-mail address (the same shape as the website's contact links). */
export const toMailtoHref = (email: string): string => `mailto:${email.trim()}`;

/**
 * `tel:` link to a number a visitor typed freely: only digits and a leading `+` survive, and the
 * Belgian "(0)" after a country code is dropped, e.g. `+32 (0)470/12.34.56` → `tel:+32470123456`.
 */
export const toTelephoneHref = (phone: string): string => {
    const digits = phone.replace(/\(0\)/g, '').replace(/[^\d+]/g, '');
    const leadingPlus = digits.startsWith('+') ? '+' : '';
    return `tel:${leadingPlus}${digits.replace(/\+/g, '')}`;
};
