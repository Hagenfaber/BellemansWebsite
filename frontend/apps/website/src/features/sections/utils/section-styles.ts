import type { CSSProperties } from 'react';
import type { ResolvedImage } from '@/lib/api/types';
import type { Background } from './section-readers';

export const BACKGROUND_CLASSES: Readonly<Record<Background, string>> = {
    white: 'bg-white',
    surface: 'bg-site-surface',
    pattern: 'bg-white',
    primary: 'bg-site-primary text-white',
};

/** The theme's pattern behind `pattern` sections, repeated at its own size; plain white without a pattern. */
export const backgroundStyle = (
    background: Background,
    pattern: ResolvedImage | undefined,
): CSSProperties | undefined => {
    if (background !== 'pattern' || !pattern) {
        return undefined;
    }

    return { backgroundImage: `url(${JSON.stringify(pattern.url)})` };
};

export const SECTION_TITLE_CLASSES = 'text-3xl font-bold text-center text-site-text';

export const SECTION_SUBTITLE_CLASSES = 'text-2xl font-semibold text-center text-site-text mb-6';

export const BUTTON_CLASSES =
    'bg-site-accent text-site-primary font-bold py-3 px-8 rounded-full hover:bg-site-accent-hover transition duration-300';
