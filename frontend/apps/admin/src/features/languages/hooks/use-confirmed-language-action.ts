import { useState } from 'react';
import { toast } from 'sonner';
import { isValidationError } from '@/lib/api/problem-details';
import { describeLanguageError } from '../utils/language-errors';

type UseConfirmedLanguageActionOptions = {
    run: () => Promise<unknown>;
    successMessage: string;
};

type UseConfirmedLanguageActionReturn = {
    open: boolean;
    setOpen: (open: boolean) => void;
    /** The API's refusal, shown inside the dialog; other failures are toasted by the query client. */
    error: string | undefined;
    confirm: () => Promise<void>;
};

/** A language change behind a confirm dialog: the dialog's state, the call, and its outcome. */
export const useConfirmedLanguageAction = ({
    run,
    successMessage,
}: UseConfirmedLanguageActionOptions): UseConfirmedLanguageActionReturn => {
    const [open, setOpenState] = useState(false);
    const [error, setError] = useState<string>();

    const setOpen = (next: boolean) => {
        setError(undefined);
        setOpenState(next);
    };

    const confirm = async () => {
        setError(undefined);
        try {
            await run();
            toast.success(successMessage);
            setOpenState(false);
        } catch (failure) {
            setError(isValidationError(failure) ? describeLanguageError(failure) : undefined);
        }
    };

    return { open, setOpen, error, confirm };
};
