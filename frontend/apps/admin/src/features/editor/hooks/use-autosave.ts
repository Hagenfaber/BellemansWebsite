import { useCallback, useEffect, useRef, useState } from 'react';
import type { Issue } from '../types';
import {
    type AutosaveEvent,
    type AutosaveState,
    autosaveReducer,
    initialAutosave,
    shouldScheduleSave,
} from '../utils/autosave-machine';
import { runSave, type SaveOutcome } from '../utils/save-outcome';

/** How long the editor waits after the last edit before it saves. */
export const AUTOSAVE_DEBOUNCE_MS = 1200;

export type SaveDraft<TDocument> = (
    document: TDocument,
    revision: number,
) => Promise<{ revision: number; issues: Issue[] }>;

type UseAutosaveOptions<TDocument> = {
    revision: number;
    issues: Issue[];
    /** The document as it is now; read when a save starts. */
    current: () => TDocument;
    save: SaveDraft<TDocument>;
    debounceMs?: number;
};

export type UseAutosaveReturn = {
    state: AutosaveState;
    edited: () => void;
    /** Saves what is pending now; resolves true when everything is saved. */
    flush: () => Promise<boolean>;
    retry: () => void;
    keepMine: (revision: number) => void;
    loaded: (revision: number, issues?: Issue[]) => void;
};

const outcomeEvent = (outcome: SaveOutcome): AutosaveEvent => {
    switch (outcome.kind) {
        case 'saved':
            return { type: 'saveSucceeded', revision: outcome.revision, issues: outcome.issues };
        case 'conflict':
            return { type: 'saveConflicted' };
        default:
            return { type: 'saveFailed', message: outcome.message, issues: outcome.issues };
    }
};

/**
 * Debounced draft saving on top of the autosave state machine. The machine's state is mirrored in a
 * ref, so `flush` can tell synchronously what is left once a save has settled.
 */
export const useAutosave = <TDocument>({
    revision,
    issues,
    current,
    save,
    debounceMs = AUTOSAVE_DEBOUNCE_MS,
}: UseAutosaveOptions<TDocument>): UseAutosaveReturn => {
    const [state, setState] = useState(() => initialAutosave(revision, issues));
    const stateRef = useRef(state);
    const latest = useRef({ current, save });
    latest.current = { current, save };
    const inFlight = useRef<Promise<void> | null>(null);

    const send = useCallback((event: AutosaveEvent) => {
        stateRef.current = autosaveReducer(stateRef.current, event);
        setState(stateRef.current);
    }, []);

    const saveNow = useCallback((): Promise<void> => {
        if (inFlight.current) {
            return inFlight.current;
        }

        const before = stateRef.current;
        send({ type: 'saveStarted' });
        if (stateRef.current === before) {
            return Promise.resolve();
        }

        const document = latest.current.current();
        inFlight.current = runSave(() => latest.current.save(document, before.revision))
            .then((outcome) => send(outcomeEvent(outcome)))
            .finally(() => {
                inFlight.current = null;
            });
        return inFlight.current;
    }, [send]);

    useEffect(() => {
        if (!shouldScheduleSave(state)) {
            return;
        }

        const timer = setTimeout(() => void saveNow(), debounceMs);
        return () => clearTimeout(timer);
    }, [state, debounceMs, saveNow]);

    const flush = useCallback(async () => {
        await inFlight.current;
        await saveNow();
        return stateRef.current.status === 'saved';
    }, [saveNow]);

    return {
        state,
        edited: useCallback(() => send({ type: 'edited' }), [send]),
        flush,
        retry: useCallback(() => void saveNow(), [saveNow]),
        keepMine: useCallback((next: number) => send({ type: 'keptMine', revision: next }), [send]),
        loaded: useCallback(
            (next: number, found?: Issue[]) => send({ type: 'loaded', revision: next, issues: found }),
            [send],
        ),
    };
};
