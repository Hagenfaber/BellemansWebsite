import type { FieldChange } from './values-diff';

/** One line of a document diff: where (a section, the page settings or the globals) and what changed. */
export type DocumentChange = FieldChange & {
    /** "Kaarten (sectie 3)", "Pagina-instellingen" or "Algemene teksten". */
    scope: string;
};

export const inScope = (scope: string, changes: readonly FieldChange[]): DocumentChange[] =>
    changes.map((change) => ({ ...change, scope }));
