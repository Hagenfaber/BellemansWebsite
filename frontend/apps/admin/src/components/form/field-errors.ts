/**
 * A field's errors as text. A Standard Schema validator (zod) reports issue objects, a function
 * validator plain strings; duplicates from onChange and onSubmit collapse into one.
 */
export const errorMessages = (errors: readonly unknown[]): string[] => {
    const messages = errors
        .map((error) => {
            if (typeof error === 'string') {
                return error;
            }

            const message = (error as { message?: unknown } | null)?.message;
            return typeof message === 'string' ? message : '';
        })
        .filter((message) => message !== '');
    return [...new Set(messages)];
};
