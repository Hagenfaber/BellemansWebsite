import { type RefObject, useLayoutEffect, useRef } from 'react';

const growToFit = (textarea: HTMLTextAreaElement) => {
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight + textarea.offsetHeight - textarea.clientHeight}px`;
};

/** A textarea that grows with its text (up to its CSS max-height), in every browser. */
export const useAutoGrow = (value: string): RefObject<HTMLTextAreaElement | null> => {
    const ref = useRef<HTMLTextAreaElement>(null);

    // Runs on every change of `value`: the height follows the text, measured on the element itself.
    useLayoutEffect(() => {
        if (ref.current) {
            growToFit(ref.current);
        }
    }, [value]);

    return ref;
};
