import type { FieldDefinition } from '@/features/content-model/types';
import type { ListItem, Values, ValuesPath } from '../types';
import { writeFieldValue } from './field-values';
import { duplicateListItem, insertListItem, moveListItem, removeListItem, updateListItem } from './list-ops';

export type ValueChange = { path: ValuesPath; field: FieldDefinition; language: string; value: unknown };

/** Edits inside one values object (a section's, a list item's or the globals'), shared by every document. */
export type ValuesAction =
    | ({ type: 'setValue' } & ValueChange)
    /** Several values at once, one undo step: e.g. "Vertaal lege velden". */
    | { type: 'setValues'; changes: ValueChange[] }
    | { type: 'addItem'; path: ValuesPath; listField: string; item: ListItem; index?: number }
    | { type: 'removeItem'; path: ValuesPath; listField: string; itemId: string }
    | { type: 'moveItem'; path: ValuesPath; listField: string; from: number; to: number }
    | { type: 'duplicateItem'; path: ValuesPath; listField: string; itemId: string; newId: string };

/** How a document exposes its values objects: by section id, `null` being the globals root. */
export type ValuesAccess<TDocument> = (
    document: TDocument,
    sectionId: string | null,
    update: (values: Values) => Values,
) => TDocument;

/** Reaches into a list item when the path names one. */
const atPath =
    (path: ValuesPath, update: (values: Values) => Values) =>
    (values: Values): Values => {
        if (!path.item) {
            return update(values);
        }

        return updateListItem(values, path.item.listField, path.item.itemId, update);
    };

const applyChange = <TDocument>(document: TDocument, change: ValueChange, access: ValuesAccess<TDocument>) =>
    access(
        document,
        change.path.sectionId,
        atPath(change.path, (values) => writeFieldValue(values, change.field, change.language, change.value)),
    );

type ListAction = Exclude<ValuesAction, { type: 'setValue' | 'setValues' }>;

const listUpdate = (action: ListAction) => (values: Values) => {
    switch (action.type) {
        case 'addItem':
            return insertListItem(values, action.listField, action.item, action.index);
        case 'removeItem':
            return removeListItem(values, action.listField, action.itemId);
        case 'moveItem':
            return moveListItem(values, action.listField, action.from, action.to);
        case 'duplicateItem':
            return duplicateListItem(values, action.listField, action.itemId, action.newId);
        default: {
            const unknownAction: never = action;
            throw new Error(`Unknown list action ${JSON.stringify(unknownAction)}`);
        }
    }
};

export const applyValuesAction = <TDocument>(
    document: TDocument,
    action: ValuesAction,
    access: ValuesAccess<TDocument>,
): TDocument => {
    if (action.type === 'setValue') {
        return applyChange(document, action, access);
    }

    if (action.type === 'setValues') {
        return action.changes.reduce((current, change) => applyChange(current, change, access), document);
    }

    return access(document, action.path.sectionId, atPath(action.path, listUpdate(action)));
};

const VALUE_ACTIONS: ReadonlySet<string> = new Set([
    'setValue',
    'setValues',
    'addItem',
    'removeItem',
    'moveItem',
    'duplicateItem',
]);

export const isValuesAction = (action: { type: string }): action is ValuesAction => VALUE_ACTIONS.has(action.type);
