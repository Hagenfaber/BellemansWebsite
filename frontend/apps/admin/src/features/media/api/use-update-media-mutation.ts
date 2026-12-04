import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import type { MediaItem, UpdateMediaRequest } from '../types';
import { MEDIA_TEXT } from '../utils/media-text';
import { invalidateMediaReads } from './invalidate-media-reads';

export type UpdateMediaInput = UpdateMediaRequest & { id: string };

/**
 * Renames a media item and sets its focal point and alt texts, all in one PUT. Toasts on success;
 * a refusal is toasted by the query client.
 */
export const useUpdateMediaMutation = () => {
    const api = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, fileName, focalX, focalY, alt }: UpdateMediaInput): Promise<MediaItem> =>
            unwrap(
                await api.PUT('/api/media/{id}', {
                    params: { path: { id } },
                    body: { fileName, focalX, focalY, alt },
                }),
            ),
        meta: { successMessage: MEDIA_TEXT.details.saved },
        onSuccess: () => invalidateMediaReads(queryClient),
    });
};
