import type { GlobalsDocument } from '../types';
import { applyValuesAction, type ValuesAccess, type ValuesAction } from './values-reducer';

/** The globals have one values object: the root, addressed with `sectionId: null`. */
const rootValues: ValuesAccess<GlobalsDocument> = (document, sectionId, update) =>
    sectionId === null ? { ...document, values: update(document.values) } : document;

export const globalsReducer = (document: GlobalsDocument, action: ValuesAction): GlobalsDocument =>
    applyValuesAction(document, action, rootValues);
