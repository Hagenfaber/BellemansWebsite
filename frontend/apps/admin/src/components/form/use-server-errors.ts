import { useCallback, useState } from 'react';
import { type FieldErrors, isValidationError, toFieldErrors, type ValidationMessages } from '@/lib/api/problem-details';

type UseServerErrorsReturn = {
    errors: FieldErrors;
    /** Shows a 400/409's messages on their fields; returns false for any other failure. */
    capture: (error: unknown) => boolean;
    clear: () => void;
};

const NO_ERRORS: FieldErrors = {};

/** The server's verdict on the last submit, per field, in the app's wording where it has one. */
export const useServerErrors = (messages: ValidationMessages): UseServerErrorsReturn => {
    const [errors, setErrors] = useState<FieldErrors>(NO_ERRORS);
    const clear = useCallback(() => setErrors(NO_ERRORS), []);
    const capture = useCallback(
        (error: unknown) => {
            if (!isValidationError(error)) {
                return false;
            }

            setErrors(toFieldErrors(error, messages));
            return true;
        },
        [messages],
    );

    return { errors, capture, clear };
};
