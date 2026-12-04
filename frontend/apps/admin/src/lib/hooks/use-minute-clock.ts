import { useEffect, useState } from 'react';

const MINUTE_MS = 60_000;

/**
 * The current time, refreshed every minute, so relative times ("3 minuten geleden", "volgende poging
 * om 15:02") keep up while the page stays open, without calling `Date.now()` during render.
 */
export const useMinuteClock = (): number => {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), MINUTE_MS);
        return () => window.clearInterval(timer);
    }, []);

    return now;
};
