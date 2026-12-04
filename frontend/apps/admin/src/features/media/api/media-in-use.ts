import { HTTP_STATUS, hasStatus } from '@/lib/api/api-error';
import type { MediaInUseProblem, MediaUsage } from '../types';

/**
 * The usages a delete's 409 answered with: the places that still use the item. Undefined for any
 * other failure; an empty list when the API refused without saying where.
 */
export const mediaInUseUsages = (error: unknown): MediaUsage[] | undefined => {
    if (!hasStatus(error, HTTP_STATUS.conflict)) {
        return undefined;
    }

    const usages = (error.problem as MediaInUseProblem | undefined)?.usages;
    return Array.isArray(usages) ? usages : [];
};
