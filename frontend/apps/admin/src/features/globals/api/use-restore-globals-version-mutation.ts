import { unwrap } from '@/lib/api/api-error';
import { useGlobalsActionMutation } from './use-globals-action-mutation';

/** Copies a published version of the globals into the draft. */
export const useRestoreGlobalsVersionMutation = (number: number) =>
    useGlobalsActionMutation(async (api) =>
        unwrap(await api.POST('/api/globals/versions/{number}/restore', { params: { path: { number } } })),
    );
