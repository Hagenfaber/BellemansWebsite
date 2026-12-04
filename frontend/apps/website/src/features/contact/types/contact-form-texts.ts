/** Every text of the contact form, from the `contactForm` section. */
export type ContactFormTexts = {
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    requiredFieldsNote: string;
    submitLabel: string;
    submittingLabel: string;
    successMessage: string;
    errorMessage: string;
    directContactText: string;
    rateLimitMessage: string;
    nameRequiredError: string;
    nameTooLongError: string;
    emailRequiredError: string;
    emailInvalidError: string;
    emailTooLongError: string;
    phoneTooLongError: string;
    messageRequiredError: string;
    messageTooLongError: string;
    invalidFieldError: string;
};

export const CONTACT_FORM_TEXT_FIELDS = [
    'nameLabel',
    'namePlaceholder',
    'emailLabel',
    'emailPlaceholder',
    'phoneLabel',
    'phonePlaceholder',
    'messageLabel',
    'messagePlaceholder',
    'requiredFieldsNote',
    'submitLabel',
    'submittingLabel',
    'successMessage',
    'errorMessage',
    'directContactText',
    'rateLimitMessage',
    'nameRequiredError',
    'nameTooLongError',
    'emailRequiredError',
    'emailInvalidError',
    'emailTooLongError',
    'phoneTooLongError',
    'messageRequiredError',
    'messageTooLongError',
    'invalidFieldError',
] as const satisfies ReadonlyArray<keyof ContactFormTexts>;
