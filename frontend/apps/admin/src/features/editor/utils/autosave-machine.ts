import type { Issue } from '../types';

/**
 * - saved: what is shown is what the server has
 * - dirty: edits wait for the debounce
 * - saving: a save is in flight (edits may continue meanwhile)
 * - error: the last save failed; the next edit or a retry tries again
 * - conflict: someone else saved first (409); autosave stops until the user chooses
 */
export type AutosaveStatus = 'saved' | 'dirty' | 'saving' | 'error' | 'conflict';

export type AutosaveState = {
    status: AutosaveStatus;
    /** The server revision the next save is based on. */
    revision: number;
    /** Counts local edits; a save records the count it sent, so later edits are never mistaken for saved. */
    editCount: number;
    savedCount: number;
    inFlightCount?: number;
    /** The server's validation findings from the last successful save. */
    issues: Issue[];
    /** Why the last save failed (error) or was refused (400 issues). */
    error?: { message: string; issues: Issue[] };
};

export type AutosaveEvent =
    | { type: 'edited' }
    | { type: 'saveStarted' }
    | { type: 'saveSucceeded'; revision: number; issues: Issue[] }
    | { type: 'saveFailed'; message: string; issues?: Issue[] }
    | { type: 'saveConflicted' }
    /** The user kept their version over a conflict: the next save goes on top of the server's revision. */
    | { type: 'keptMine'; revision: number }
    /** A new starting point: the server's document was loaded (theirs, a restore, a discard, a publish). */
    | { type: 'loaded'; revision: number; issues?: Issue[] };

export const initialAutosave = (revision: number, issues: Issue[] = []): AutosaveState => ({
    status: 'saved',
    revision,
    editCount: 0,
    savedCount: 0,
    issues,
});

const hasUnsavedEdits = (state: AutosaveState): boolean => state.editCount > state.savedCount;

const edited = (state: AutosaveState): AutosaveState => {
    const editCount = state.editCount + 1;
    if (state.status === 'saving' || state.status === 'conflict') {
        return { ...state, editCount };
    }

    return { ...state, editCount, status: 'dirty' };
};

const saveStarted = (state: AutosaveState): AutosaveState => {
    if (state.status === 'saving' || state.status === 'conflict' || !hasUnsavedEdits(state)) {
        return state;
    }

    return { ...state, status: 'saving', inFlightCount: state.editCount };
};

const saveSucceeded = (state: AutosaveState, revision: number, issues: Issue[]): AutosaveState => {
    const savedCount = state.inFlightCount ?? state.savedCount;
    const next = { ...state, revision, issues, savedCount, inFlightCount: undefined, error: undefined };
    return { ...next, status: hasUnsavedEdits(next) ? 'dirty' : 'saved' };
};

const failed = (state: AutosaveState, message: string, issues: Issue[]): AutosaveState => ({
    ...state,
    status: 'error',
    inFlightCount: undefined,
    error: { message, issues },
});

export const autosaveReducer = (state: AutosaveState, event: AutosaveEvent): AutosaveState => {
    switch (event.type) {
        case 'edited':
            return edited(state);
        case 'saveStarted':
            return saveStarted(state);
        case 'saveSucceeded':
            return saveSucceeded(state, event.revision, event.issues);
        case 'saveFailed':
            return failed(state, event.message, event.issues ?? []);
        case 'saveConflicted':
            return { ...state, status: 'conflict', inFlightCount: undefined };
        case 'keptMine':
            return { ...state, status: 'dirty', revision: event.revision, error: undefined };
        case 'loaded':
            return initialAutosave(event.revision, event.issues);
        default: {
            const unknownEvent: never = event;
            throw new Error(`Unknown autosave event ${JSON.stringify(unknownEvent)}`);
        }
    }
};

/** Whether the debounce should be running: there are edits and nothing stands in the way. */
export const shouldScheduleSave = (state: AutosaveState): boolean => state.status === 'dirty';

/** Whether leaving now would lose edits. */
export const hasPendingChanges = (state: AutosaveState): boolean =>
    hasUnsavedEdits(state) || state.status === 'saving' || state.status === 'conflict';
