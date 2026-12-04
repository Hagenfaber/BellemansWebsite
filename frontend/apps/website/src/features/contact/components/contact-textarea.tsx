import type { TextareaHTMLAttributes } from 'react';
import { ContactFieldError, fieldErrorId } from './contact-field-error';
import { ContactFieldLabel } from './contact-field-label';
import { CONTACT_FIELD_CLASSES } from './contact-field-styles';

type ContactTextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
    id: string;
    label: string;
    error?: string;
};

export const ContactTextarea = ({ id, label, required, error, ...textareaProps }: ContactTextareaProps) => (
    <>
        <ContactFieldLabel htmlFor={id} required={required}>
            {label}
        </ContactFieldLabel>
        <textarea
            id={id}
            name={id}
            required={required}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? fieldErrorId(id) : undefined}
            className={CONTACT_FIELD_CLASSES}
            {...textareaProps}
        />
        <ContactFieldError id={id} message={error} />
    </>
);
