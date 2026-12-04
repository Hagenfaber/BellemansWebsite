import type { FieldDefinition } from '@/features/content-model/types';
import type { GlobalsDocument, Issue } from '@/features/editor/types';
import {
    type DiffContext,
    type DocumentChange,
    diffValues,
    GLOBALS_VALUES_PATH,
    inScope,
    validateValues,
} from '@/features/editor/utils';
import { GLOBALS_TEXT } from './globals-text';

/** The admin's own checks of the globals, with the API's paths (`values.siteName.nl`). */
export const validateGlobals = (
    fields: readonly FieldDefinition[],
    document: GlobalsDocument,
    defaultLanguage: string,
): Issue[] => validateValues(fields, document.values, { containerPath: GLOBALS_VALUES_PATH, defaultLanguage });

/** What changes from `before` to `after`, readable; `before` null means never published. */
export const diffGlobals = (
    fields: readonly FieldDefinition[],
    before: GlobalsDocument | null,
    after: GlobalsDocument,
    context: DiffContext,
): DocumentChange[] => inScope(GLOBALS_TEXT.scope, diffValues(fields, before?.values ?? {}, after.values, context));
