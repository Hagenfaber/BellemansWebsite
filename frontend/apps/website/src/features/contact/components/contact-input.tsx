import type { InputHTMLAttributes } from 'react';
import { ContactFieldError, fieldErrorId } from './contact-field-error';
import { ContactFieldLabel } from './contact-field-label';
import { CONTACT_FIELD_CLASSES } from './contact-field-styles';

type ContactInputProps = InputHTMLAttributes<HTMLInputElement> & {
    id: string;
    label: string;
    error?: string;
};

export const ContactInput = ({ id, label, required, error, ...inputProps }: ContactInputProps) => (
    <>
        <ContactFieldLabel htmlFor={id} required={required}>
            {label}
        </ContactFieldLabel>
        <input
            id={id}
            name={id}
            required={required}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? fieldErrorId(id) : undefined}
            className={CONTACT_FIELD_CLASSES}
            {...inputProps}
        />
        <ContactFieldError id={id} message={error} />
    </>
);
