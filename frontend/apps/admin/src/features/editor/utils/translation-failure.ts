import { HTTP_STATUS, hasStatus } from '@/lib/api/api-error';
import { EDITOR_TEXT } from './editor-text';

/** Why a machine translation failed: not set up (404), or DeepL did not answer (502 and anything else). */
export const describeTranslationFailure = (error: unknown): string =>
    hasStatus(error, HTTP_STATUS.notFound) ? EDITOR_TEXT.translate.unavailable : EDITOR_TEXT.translate.failed;
