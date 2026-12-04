import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import type { Issue } from '../types';
import { createHistory, withHistory } from '../utils/history';
import { type SaveDraft, type UseAutosaveReturn, useAutosave } from './use-autosave';
import { useUndoShortcuts } from './use-undo-shortcuts';

type UseDocumentEditorOptions<TDocument, TAction> = {
    initial: { document: TDocument; revision: number; issues: Issue[] };
    reducer: (document: TDocument, action: TAction) => TDocument;
    save: SaveDraft<TDocument>;
};

export type DocumentEditor<TDocument, TAction> = {
    document: TDocument;
    dispatch: (action: TAction, coalesceKey?: string) => void;
    undo: () => void;
    redo: () => void;
    canUndo: boolean;
    canRedo: boolean;
    autosave: UseAutosaveReturn;
    /** Replaces the document with the server's (theirs, a restore, a discard): history and autosave start over. */
    load: (document: TDocument, revision: number, issues?: Issue[]) => void;
};

/** A document with undo/redo (Ctrl+Z outside text fields) that saves its draft by itself. */
export const useDocumentEditor = <TDocument, TAction>({
    initial,
    reducer,
    save,
}: UseDocumentEditorOptions<TDocument, TAction>): DocumentEditor<TDocument, TAction> => {
    const historyReducer = useMemo(() => withHistory(reducer), [reducer]);
    const [history, dispatchHistory] = useReducer(historyReducer, initial.document, createHistory);
    const documentRef = useRef(history.present);
    documentRef.current = history.present;
    const autosave = useAutosave({
        revision: initial.revision,
        issues: initial.issues,
        current: () => documentRef.current,
        save,
    });

    // Every change of the document that is not a load is an edit: typing, undo and redo alike.
    const synced = useRef(history.present);
    const { edited } = autosave;
    useEffect(() => {
        if (history.present === synced.current) {
            return;
        }

        synced.current = history.present;
        edited();
    }, [history.present, edited]);

    const undo = useCallback(() => dispatchHistory({ type: 'undo' }), []);
    const redo = useCallback(() => dispatchHistory({ type: 'redo' }), []);
    useUndoShortcuts(undo, redo);

    const { loaded } = autosave;
    const load = useCallback(
        (document: TDocument, revision: number, issues?: Issue[]) => {
            synced.current = document;
            dispatchHistory({ type: 'reset', present: document });
            loaded(revision, issues);
        },
        [loaded],
    );

    const dispatch = useCallback(
        (action: TAction, coalesceKey?: string) =>
            dispatchHistory({ type: 'apply', action, at: Date.now(), coalesceKey }),
        [],
    );

    return {
        document: history.present,
        dispatch,
        undo,
        redo,
        canUndo: history.past.length > 0,
        canRedo: history.future.length > 0,
        autosave,
        load,
    };
};
