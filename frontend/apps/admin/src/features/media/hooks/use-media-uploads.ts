import { useQueryClient } from '@tanstack/react-query';
import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { invalidateMediaReads } from '../api/invalidate-media-reads';
import { isUploadAborted, uploadMedia } from '../api/upload-media';
import type { MediaItem, MediaKind } from '../types';
import { describeUploadError } from '../utils/upload-errors';
import { validateUpload } from '../utils/validate-upload';

export type MediaUploadStatus = 'uploading' | 'done' | 'error';

/** One file on its way to the library, as the upload list shows it. */
export type MediaUpload = {
    id: string;
    fileName: string;
    /** From 0 to 1. */
    progress: number;
    status: MediaUploadStatus;
    /** Why it failed, in the UI language. */
    error?: string;
    /** The new item, once done. */
    media?: MediaItem;
};

export type StartUploadsOptions = {
    /** Only this kind is accepted; anything else fails before it is sent. */
    kind?: MediaKind;
    /** Called once per file that made it into the library. */
    onUploaded?: (media: MediaItem) => void;
};

type UseMediaUploadsReturn = {
    uploads: MediaUpload[];
    start: (files: readonly File[], options?: StartUploadsOptions) => void;
    /** Removes a finished upload from the list, or cancels one that is still running. */
    dismiss: (id: string) => void;
    clearFinished: () => void;
};

type Controllers = Map<string, AbortController>;

/** A new entry for the list: uploading, or failed at once when the library would refuse the file. */
const queueUpload = (file: File, id: string, kind: MediaKind | undefined): MediaUpload => {
    const error = validateUpload(file, kind) ?? undefined;
    return { id, fileName: file.name, progress: 0, status: error ? 'error' : 'uploading', error };
};

/** Leaving the page cancels every upload that is still running. */
const useAbortOnUnmount = (controllers: RefObject<Controllers>) => {
    useEffect(() => {
        const running = controllers.current;
        return () => {
            for (const controller of running.values()) {
                controller.abort();
            }
        };
    }, [controllers]);
};

/**
 * Uploads several files at once, each with its own progress and outcome. A file the library would
 * refuse (type, size) fails at once with the reason, without being sent. Every success refreshes the
 * media reads.
 */
export const useMediaUploads = (): UseMediaUploadsReturn => {
    const queryClient = useQueryClient();
    const [uploads, setUploads] = useState<MediaUpload[]>([]);
    const controllers = useRef<Controllers>(new Map());
    const nextId = useRef(0);
    useAbortOnUnmount(controllers);

    const update = useCallback((id: string, patch: Partial<MediaUpload>) => {
        setUploads((current) => current.map((upload) => (upload.id === id ? { ...upload, ...patch } : upload)));
    }, []);

    const send = async (upload: MediaUpload, file: File, onUploaded?: (media: MediaItem) => void) => {
        const controller = new AbortController();
        controllers.current.set(upload.id, controller);
        try {
            const onProgress = (progress: number) => update(upload.id, { progress });
            const media = await uploadMedia(file, { onProgress, signal: controller.signal });
            update(upload.id, { status: 'done', progress: 1, media });
            void invalidateMediaReads(queryClient);
            onUploaded?.(media);
        } catch (error) {
            if (!isUploadAborted(error)) {
                update(upload.id, { status: 'error', error: describeUploadError(error) });
            }
        } finally {
            controllers.current.delete(upload.id);
        }
    };

    const start = (files: readonly File[], { kind, onUploaded }: StartUploadsOptions = {}) => {
        const queued = files.map((file) => {
            nextId.current += 1;
            return { file, upload: queueUpload(file, `upload-${nextId.current}`, kind) };
        });
        setUploads((current) => [...queued.map(({ upload }) => upload), ...current]);
        for (const { file, upload } of queued.filter((entry) => entry.upload.status === 'uploading')) {
            void send(upload, file, onUploaded);
        }
    };

    const dismiss = (id: string) => {
        controllers.current.get(id)?.abort();
        setUploads((current) => current.filter((upload) => upload.id !== id));
    };

    const clearFinished = () => setUploads((current) => current.filter((upload) => upload.status === 'uploading'));

    return { uploads, start, dismiss, clearFinished };
};
