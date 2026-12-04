type ContactFieldErrorProps = {
    id: string;
    message: string | undefined;
};

export const fieldErrorId = (fieldId: string) => `${fieldId}-error`;

/** The validation message under a field, linked to it through `aria-describedby`. */
export const ContactFieldError = ({ id, message }: ContactFieldErrorProps) => {
    if (!message) {
        return null;
    }

    return (
        <p id={fieldErrorId(id)} className="mt-2 text-sm text-red-700">
            {message}
        </p>
    );
};
