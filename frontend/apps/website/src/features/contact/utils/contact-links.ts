/** `mailto:` link for an e-mail address shown on the page. */
export const toMailtoHref = (email: string) => `mailto:${email.trim()}`;

/** `tel:` link for a phone number shown with spaces, e.g. `+32 494 82 18 17` → `tel:+32494821817`. */
export const toTelephoneHref = (phone: string) => `tel:${phone.replace(/\s+/g, '')}`;
