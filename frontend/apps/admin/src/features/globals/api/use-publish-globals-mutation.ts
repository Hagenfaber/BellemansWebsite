import { unwrap } from '@/lib/api/api-error';
import { useGlobalsActionMutation } from './use-globals-action-mutation';

/** Publishes the globals draft; a 400 brings the issues that block it. */
export const usePublishGlobalsMutation = () =>
    useGlobalsActionMutation(async (api) => unwrap(await api.POST('/api/globals/publish')), true);
