import { useEffect, useRef, useState } from 'react';

/**
 * While a save conflict lasts, the other version as the server has it now; undefined while it loads
 * and after the conflict is resolved.
 */
export const useConflictVersion = <T>(conflicted: boolean, fetchTheirs: () => Promise<T>): T | undefined => {
    const [theirs, setTheirs] = useState<T>();
    const fetchRef = useRef(fetchTheirs);
    fetchRef.current = fetchTheirs;

    useEffect(() => {
        if (!conflicted) {
            setTheirs(undefined);
            return;
        }

        let cancelled = false;
        void fetchRef
            .current()
            .then((version) => {
                if (!cancelled) {
                    setTheirs(version);
                }
            })
            .catch(() => undefined);
        return () => {
            cancelled = true;
        };
    }, [conflicted]);

    return theirs;
};
