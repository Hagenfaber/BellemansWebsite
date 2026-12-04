import { ACTIVITY_TEXT } from './activity-text';

const SEPARATORS = /[._-]/g;

/** `page.draftSaved`, `PAGE-DRAFT-SAVED` and `page_draft_saved` all become `pagedraftsaved`. */
export const normalizeActivityCode = (code: string): string => code.trim().toLowerCase().replace(SEPARATORS, '');

const lookupByCode = (table: Record<string, string>): ReadonlyMap<string, string> =>
    new Map(Object.entries(table).map(([code, text]) => [normalizeActivityCode(code), text]));

const ACTION_PHRASES = lookupByCode(ACTIVITY_TEXT.actions);
const SYSTEM_USERS = lookupByCode(ACTIVITY_TEXT.users);

/**
 * What the user did, in Dutch, to read after their name: "heeft een pagina gepubliceerd". An action
 * the admin does not know yet still reads as a sentence, and shows the raw code.
 */
export const describeActivityAction = (action: string): string =>
    ACTION_PHRASES.get(normalizeActivityCode(action)) ?? ACTIVITY_TEXT.unknownAction(action.trim());

/** Who did it: the user's name, a Dutch name for the seeder and the scheduler, or "Iemand". */
export const activityActor = (user: string): string => {
    const name = user.trim();
    if (!name) {
        return ACTIVITY_TEXT.someone;
    }

    return SYSTEM_USERS.get(normalizeActivityCode(name)) ?? name;
};
