import type { FieldDefinition } from '@/features/content-model/types';
import { fieldsInGroups, fieldsOutsideGroups } from '@/features/editor/utils';

export type GlobalsScreen = 'texts' | 'theme' | 'organization';

type ScreenSpec = { groups?: readonly string[]; excludeGroups?: readonly string[]; preview: boolean };

/** Which globals each screen edits (by the schema's `group`) and whether it shows the live preview. */
export const GLOBALS_SCREENS: Record<GlobalsScreen, ScreenSpec> = {
    theme: { groups: ['theme'], preview: true },
    organization: { groups: ['organization', 'contact'], preview: true },
    texts: { excludeGroups: ['theme', 'organization', 'contact'], preview: false },
};

/** The screen's fields in schema order; a schema without groups puts everything on the texts screen. */
export const screenFields = (fields: readonly FieldDefinition[], screen: GlobalsScreen): FieldDefinition[] => {
    const spec = GLOBALS_SCREENS[screen];
    if (spec.groups) {
        return fieldsInGroups(fields, spec.groups);
    }

    return fieldsOutsideGroups(fields, spec.excludeGroups ?? []);
};
