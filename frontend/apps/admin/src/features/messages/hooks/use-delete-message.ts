import { useState } from 'react';
import { useDeleteContactRequestMutation } from '../api/use-delete-contact-request-mutation';

type UseDeleteMessageReturn = {
    open: boolean;
    setOpen: (open: boolean) => void;
    isPending: boolean;
    confirm: () => Promise<void>;
};

/**
 * Deletes a message behind a confirm dialog, then calls `onDeleted` (the sheet closes). The success
 * and failure toasts come from the query client; after a failure the dialog stays open to try again.
 */
export const useDeleteMessage = (id: string, onDeleted: () => void): UseDeleteMessageReturn => {
    const [open, setOpen] = useState(false);
    const mutation = useDeleteContactRequestMutation();

    const confirm = async () => {
        try {
            await mutation.mutateAsync(id);
        } catch {
            // Already toasted by the query client; the dialog stays open.
            return;
        }

        setOpen(false);
        onDeleted();
    };

    return { open, setOpen, isPending: mutation.isPending, confirm };
};
