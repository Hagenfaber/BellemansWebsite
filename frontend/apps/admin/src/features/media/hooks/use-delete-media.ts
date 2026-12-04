import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { isValidationError } from '@/lib/api/problem-details';
import { invalidateMediaReads } from '../api/invalidate-media-reads';
import { mediaInUseUsages } from '../api/media-in-use';
import { useDeleteMediaMutation } from '../api/use-delete-media-mutation';
import type { MediaItem, MediaUsage } from '../types';
import { MEDIA_TEXT } from '../utils/media-text';

type UseDeleteMediaReturn = {
    open: boolean;
    setOpen: (open: boolean) => void;
    isPending: boolean;
    /** The API's refusal, shown inside the dialog; other failures are toasted by the query client. */
    error: string | undefined;
    /** Where the item turned out to be used, when the API answered 409. */
    conflictUsages: MediaUsage[] | undefined;
    confirm: () => Promise<void>;
};

const describeRefusal = (error: unknown): string | undefined => {
    if (mediaInUseUsages(error)) {
        return MEDIA_TEXT.remove.conflict;
    }

    return isValidationError(error) ? error.message : undefined;
};

/**
 * Deletes a media item behind a confirm dialog. The panel only offers it for an unused item, but a page
 * can start using it meanwhile: the API then answers 409 with the usages, which the dialog lists, and
 * the panel's count and usages are refreshed.
 */
export const useDeleteMedia = (
    media: Pick<MediaItem, 'id' | 'fileName'>,
    onDeleted: () => void,
): UseDeleteMediaReturn => {
    const [open, setOpenState] = useState(false);
    const [error, setError] = useState<string>();
    const [conflictUsages, setConflictUsages] = useState<MediaUsage[]>();
    const mutation = useDeleteMediaMutation();
    const queryClient = useQueryClient();

    const setOpen = (next: boolean) => {
        setError(undefined);
        setConflictUsages(undefined);
        setOpenState(next);
    };

    const confirm = async () => {
        setError(undefined);
        try {
            await mutation.mutateAsync(media.id);
        } catch (failure) {
            const usages = mediaInUseUsages(failure);
            setError(describeRefusal(failure));
            setConflictUsages(usages);
            if (usages) {
                void invalidateMediaReads(queryClient);
            }
            return;
        }

        toast.success(MEDIA_TEXT.remove.done(media.fileName));
        setOpenState(false);
        onDeleted();
    };

    return { open, setOpen, isPending: mutation.isPending, error, conflictUsages, confirm };
};
