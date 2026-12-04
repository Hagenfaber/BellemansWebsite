import type { FieldDefinition } from '@/features/content-model/types';
import { useEditorContext } from '../context/editor-context';
import type { ValuesPath } from '../types';
import { newListItem } from '../utils/field-defaults';

type UseListActionsReturn = {
    /** Adds a new item with the schema's defaults at the end and returns its id. */
    add: () => string;
    move: (from: number, to: number) => void;
    duplicate: (itemId: string) => void;
    remove: (itemId: string) => void;
};

/** The edits of one list field, as undoable document actions. */
export const useListActions = (listField: FieldDefinition, path: ValuesPath): UseListActionsReturn => {
    const { dispatch, newId, languages } = useEditorContext();
    const listName = listField.name;

    return {
        add: () => {
            const item = newListItem(listField, languages.defaultLanguage, newId);
            dispatch({ type: 'addItem', path, listField: listName, item });
            return item.id;
        },
        move: (from, to) => dispatch({ type: 'moveItem', path, listField: listName, from, to }),
        duplicate: (itemId) => dispatch({ type: 'duplicateItem', path, listField: listName, itemId, newId: newId() }),
        remove: (itemId) => dispatch({ type: 'removeItem', path, listField: listName, itemId }),
    };
};
