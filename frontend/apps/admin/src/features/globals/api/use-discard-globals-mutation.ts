import { unwrap } from '@/lib/api/api-error';
import { useGlobalsActionMutation } from './use-globals-action-mutation';

/** Throws the globals draft away: it becomes the published document again. */
export const useDiscardGlobalsMutation = () =>
    useGlobalsActionMutation(async (api) => unwrap(await api.POST('/api/globals/discard')));
