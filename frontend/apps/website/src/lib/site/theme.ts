import type { CSSProperties } from 'react';
import { readOption, type Values } from '@/lib/content/resolved-values';

const SYSTEM_SANS =
    'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"';
const SYSTEM_SERIF = 'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif';

/** The fonts the theme's `headingFont`/`bodyFont` select offers; the webfonts are bundled (styles.css). */
export const FONT_STACKS = {
    'system-sans': SYSTEM_SANS,
    'system-serif': SYSTEM_SERIF,
    inter: `"Inter Variable", ${SYSTEM_SANS}`,
    montserrat: `"Montserrat Variable", ${SYSTEM_SANS}`,
    lora: `"Lora Variable", ${SYSTEM_SERIF}`,
    merriweather: `"Merriweather Variable", ${SYSTEM_SERIF}`,
} as const;

export type FontId = keyof typeof FONT_STACKS;

const FONT_IDS = Object.keys(FONT_STACKS) as FontId[];
const COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;
const MIN_RADIUS = 0;
const MAX_RADIUS = 24;

/** Theme globals → custom property; styles.css maps them to Tailwind colours and the shared UI tokens. */
const COLOR_PROPERTIES = {
    primaryColor: '--site-primary',
    accentColor: '--site-accent',
    accentHoverColor: '--site-accent-hover',
    surfaceColor: '--site-surface',
    textColor: '--site-text',
    mutedColor: '--site-muted',
} as const;

/** The globals `themeStyle` reads (the theme's images are read with the other globals). */
export const THEME_STYLE_FIELDS = [...Object.keys(COLOR_PROPERTIES), 'headingFont', 'bodyFont', 'radius'];

type ThemeStyle = CSSProperties & Record<`--${string}`, string>;

/** Only `#rrggbb`: a colour from the CMS goes into a style attribute, so nothing else may pass. */
const readColor = (values: Values, name: string): string | undefined => {
    const value = values[name];
    return typeof value === 'string' && COLOR_PATTERN.test(value) ? value : undefined;
};

const readRadius = (values: Values): string | undefined => {
    const value = values.radius;
    if (typeof value !== 'number' || !Number.isFinite(value)) {
        return undefined;
    }

    return `${Math.min(Math.max(Math.round(value), MIN_RADIUS), MAX_RADIUS)}px`;
};

const colorProperties = (values: Values): Record<string, string> =>
    Object.fromEntries(
        Object.entries(COLOR_PROPERTIES).flatMap(([name, property]) => {
            const color = readColor(values, name);
            return color ? [[property, color]] : [];
        }),
    );

/**
 * The site's theme as CSS custom properties for the `<html>` style attribute. Invalid or missing values are
 * left out, so the neutral defaults in styles.css apply instead.
 */
export const themeStyle = (values: Values): ThemeStyle => {
    const radius = readRadius(values);
    return {
        ...colorProperties(values),
        '--site-font-heading': FONT_STACKS[readOption(values, 'headingFont', FONT_IDS, 'system-sans')],
        '--site-font-body': FONT_STACKS[readOption(values, 'bodyFont', FONT_IDS, 'system-sans')],
        ...(radius && { '--radius': radius }),
    };
};
