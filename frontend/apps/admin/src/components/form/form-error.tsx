type FormErrorProps = {
    message: string | undefined;
};

/** A failure that belongs to no single field, announced when it appears. */
export const FormError = ({ message }: FormErrorProps) => {
    if (!message) {
        return null;
    }

    return (
        <p
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
            {message}
        </p>
    );
};
