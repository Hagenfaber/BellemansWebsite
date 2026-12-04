import { useBlocker } from '@tanstack/react-router';
import { useEffect, useState } from 'react';

type UseLeaveGuardOptions = {
    hasPendingChanges: boolean;
    /** Tries to save what is pending; true when everything is saved. */
    flush: () => Promise<boolean>;
};

type UseLeaveGuardReturn = {
    /** A navigation is held and saving it first did not succeed (or is still running). */
    isBlocked: boolean;
    isSaving: boolean;
    stay: () => void;
    leave: () => void;
};

/**
 * Leaving with unsaved edits first saves them and then continues by itself; only when saving fails
 * does the user have to choose. Changing only the search (tab, language) stays on the page.
 */
export const useLeaveGuard = ({ hasPendingChanges, flush }: UseLeaveGuardOptions): UseLeaveGuardReturn => {
    const [isSaving, setIsSaving] = useState(false);
    const blocker = useBlocker({
        shouldBlockFn: ({ current, next }) => current.pathname !== next.pathname,
        disabled: !hasPendingChanges,
        enableBeforeUnload: hasPendingChanges,
        withResolver: true,
    });
    const blocked = blocker.status === 'blocked';
    const { proceed } = blocker;

    useEffect(() => {
        if (!blocked) {
            return;
        }

        setIsSaving(true);
        void flush()
            .then((saved) => saved && proceed?.())
            .finally(() => setIsSaving(false));
    }, [blocked, flush, proceed]);

    return {
        isBlocked: blocked,
        isSaving,
        stay: () => blocker.reset?.(),
        leave: () => blocker.proceed?.(),
    };
};
