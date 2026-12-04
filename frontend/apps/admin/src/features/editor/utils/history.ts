/** How many steps undo can go back. */
export const HISTORY_LIMIT = 100;

/** Edits with the same key within this time are one undo step, so typing is not undone letter by letter. */
export const COALESCE_MS = 1000;

export type History<T> = {
    past: T[];
    present: T;
    future: T[];
    /** The key and time of the last edit, for coalescing. */
    last?: { key: string; at: number };
};

export type HistoryEvent<T, A> =
    | { type: 'apply'; action: A; at: number; coalesceKey?: string }
    | { type: 'undo' }
    | { type: 'redo' }
    /** A new starting point (load, restore, conflict resolution): the history is cleared. */
    | { type: 'reset'; present: T };

export const createHistory = <T>(present: T): History<T> => ({ past: [], present, future: [] });

const coalesces = <T>(history: History<T>, key: string | undefined, at: number): boolean =>
    key !== undefined && history.last?.key === key && at - history.last.at < COALESCE_MS;

const apply = <T>(history: History<T>, next: T, event: { at: number; coalesceKey?: string }): History<T> => {
    const last = event.coalesceKey === undefined ? undefined : { key: event.coalesceKey, at: event.at };
    if (coalesces(history, event.coalesceKey, event.at)) {
        return { ...history, present: next, future: [], last };
    }

    return { past: [...history.past, history.present].slice(-HISTORY_LIMIT), present: next, future: [], last };
};

const undo = <T>(history: History<T>): History<T> => {
    const previous = history.past.at(-1);
    if (previous === undefined) {
        return history;
    }

    return { past: history.past.slice(0, -1), present: previous, future: [history.present, ...history.future] };
};

const redo = <T>(history: History<T>): History<T> => {
    const [next, ...rest] = history.future;
    if (next === undefined) {
        return history;
    }

    return { past: [...history.past, history.present], present: next, future: rest };
};

/** Wraps a document reducer with undo and redo. An edit that changes nothing leaves the history alone. */
export const withHistory =
    <T, A>(reducer: (state: T, action: A) => T) =>
    (history: History<T>, event: HistoryEvent<T, A>): History<T> => {
        switch (event.type) {
            case 'apply': {
                const next = reducer(history.present, event.action);
                return next === history.present ? history : apply(history, next, event);
            }
            case 'undo':
                return undo(history);
            case 'redo':
                return redo(history);
            case 'reset':
                return createHistory(event.present);
            default: {
                const unknownEvent: never = event;
                throw new Error(`Unknown history event ${JSON.stringify(unknownEvent)}`);
            }
        }
    };
