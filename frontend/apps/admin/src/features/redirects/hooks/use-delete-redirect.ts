import { useState } from 'react';
import { toast } from 'sonner';
import { useDeleteRedirectMutation } from '../api/use-delete-redirect-mutation';
import type { Redirect } from '../types';
import { REDIRECTS_TEXT } from '../utils/redirects-text';

type UseDeleteRedirectReturn = {
    open: boolean;
    setOpen: (open: boolean) => void;
    isPending: boolean;
    confirm: () => Promise<void>;
};

/**
 * Deletes a redirect behind a confirm dialog. The Admin API has no validation failure for a delete, so
 * a failure is the query client's toast and the dialog stays open to try again or cancel.
 */
export const useDeleteRedirect = (redirect: Redirect): UseDeleteRedirectReturn => {
    const [open, setOpen] = useState(false);
    const mutation = useDeleteRedirectMutation();

    const confirm = async () => {
        try {
            await mutation.mutateAsync(redirect.id);
        } catch {
            // Already toasted by the query client; the dialog stays open.
            return;
        }

        toast.success(REDIRECTS_TEXT.remove.done(redirect.fromPath));
        setOpen(false);
    };

    return { open, setOpen, isPending: mutation.isPending, confirm };
};
