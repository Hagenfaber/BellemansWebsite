import { unwrap } from '@/lib/api/api-error';
import type { ApiClient } from '@/lib/api/client';

/**
 * The whole site as one JSON file, as a blob so it can be saved as it came. A failure is an
 * `ApiError` (an `UnauthorizedError` for a lost session), like any other call.
 */
export const fetchExport = async (api: ApiClient): Promise<Blob> =>
    unwrap(await api.GET('/api/export', { parseAs: 'blob' }));
