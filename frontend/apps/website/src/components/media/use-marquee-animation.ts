import { type RefObject, useEffect } from 'react';

const LOOP_DURATION_MS = 30_000;

/**
 * Scrolls the element left continuously. The element holds its content twice, so shifting it by half
 * its width and starting over loops seamlessly.
 */
export const useMarqueeAnimation = (ref: RefObject<HTMLElement | null>): void => {
    useEffect(() => {
        const element = ref.current;
        if (!element) {
            return;
        }

        const loopWidth = element.scrollWidth / 2;
        let startTime: number | undefined;
        let animationId = 0;

        const animate = (currentTime: number) => {
            startTime ??= currentTime;
            const progress = ((currentTime - startTime) % LOOP_DURATION_MS) / LOOP_DURATION_MS;
            element.style.transform = `translateX(${-(progress * loopWidth)}px)`;
            animationId = requestAnimationFrame(animate);
        };

        animationId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(animationId);
    }, [ref]);
};
