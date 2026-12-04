import { describe, expect, it } from 'vitest';
import {
    type AutosaveEvent,
    autosaveReducer,
    hasPendingChanges,
    initialAutosave,
    shouldScheduleSave,
} from './autosave-machine';

const run = (...events: AutosaveEvent[]) => events.reduce(autosaveReducer, initialAutosave(7));

const warning = {
    severity: 'warning' as const,
    code: 'required',
    message: 'Verplicht',
    path: 'sections[0].values.title.nl',
};

describe('autosave state machine', () => {
    it('starts saved, becomes dirty on an edit and schedules a save', () => {
        const state = run({ type: 'edited' });

        expect(state.status).toBe('dirty');
        expect(shouldScheduleSave(state)).toBe(true);
        expect(hasPendingChanges(state)).toBe(true);
    });

    it('saves and takes the new revision and the server findings', () => {
        const state = run(
            { type: 'edited' },
            { type: 'saveStarted' },
            { type: 'saveSucceeded', revision: 8, issues: [warning] },
        );

        expect(state).toMatchObject({ status: 'saved', revision: 8, issues: [warning] });
        expect(hasPendingChanges(state)).toBe(false);
    });

    it('does not mistake edits made while saving for saved: it goes back to dirty', () => {
        const state = run(
            { type: 'edited' },
            { type: 'saveStarted' },
            { type: 'edited' },
            { type: 'saveSucceeded', revision: 8, issues: [] },
        );

        expect(state.status).toBe('dirty');
        expect(state.revision).toBe(8);
    });

    it('does not start a second save while one is in flight, nor without edits', () => {
        const saving = run({ type: 'edited' }, { type: 'saveStarted' });
        expect(autosaveReducer(saving, { type: 'saveStarted' })).toBe(saving);

        const clean = initialAutosave(1);
        expect(autosaveReducer(clean, { type: 'saveStarted' })).toBe(clean);
    });

    it('keeps the edits after a failed save, and the next edit makes it dirty again', () => {
        const failed = run({ type: 'edited' }, { type: 'saveStarted' }, { type: 'saveFailed', message: 'Netwerkfout' });
        expect(failed).toMatchObject({ status: 'error', error: { message: 'Netwerkfout', issues: [] } });
        expect(shouldScheduleSave(failed)).toBe(false);
        expect(hasPendingChanges(failed)).toBe(true);

        expect(autosaveReducer(failed, { type: 'edited' }).status).toBe('dirty');
    });

    it('stops on a conflict until the user chooses; editing does not restart autosave', () => {
        const conflict = run(
            { type: 'edited' },
            { type: 'saveStarted' },
            { type: 'saveConflicted' },
            { type: 'edited' },
        );

        expect(conflict.status).toBe('conflict');
        expect(shouldScheduleSave(conflict)).toBe(false);
        expect(hasPendingChanges(conflict)).toBe(true);
    });

    it('"keep mine" saves on top of the server revision; "take theirs" starts clean', () => {
        const conflict = run({ type: 'edited' }, { type: 'saveStarted' }, { type: 'saveConflicted' });

        const mine = autosaveReducer(conflict, { type: 'keptMine', revision: 12 });
        expect(mine).toMatchObject({ status: 'dirty', revision: 12 });

        const theirs = autosaveReducer(conflict, { type: 'loaded', revision: 12 });
        expect(theirs).toEqual(initialAutosave(12));
    });
});
