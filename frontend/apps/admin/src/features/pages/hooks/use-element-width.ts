import { type RefObject, useEffect, useState } from 'react';

/** The element's content width, kept up to date as the layout changes. */
export const useElementWidth = (element: RefObject<HTMLElement | null>): number => {
    const [width, setWidth] = useState(0);

    useEffect(() => {
        const target = element.current;
        if (!target) {
            return;
        }

        const observer = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
        observer.observe(target);
        return () => observer.disconnect();
    }, [element]);

    return width;
};
