import type { FieldKind } from '../types';

/** The longest value per text kind when the schema sets no `maxLength`, as the Admin API enforces it. */
export const TEXT_LIMITS = {
    text: 500,
    longText: 20_000,
    markdown: 20_000,
} as const;

/** An image's alt text, in every language. */
export const ALT_MAX_LENGTH = 500;

/** Whether a field kind's value is a language map when the schema does not say. */
const DEFAULT_TRANSLATABLE: Record<FieldKind, boolean> = {
    text: true,
    longText: true,
    markdown: true,
    image: true,
    video: false,
    link: true,
    icon: false,
    select: false,
    boolean: false,
    color: false,
    number: false,
    list: false,
};

export type TextKind = keyof typeof TEXT_LIMITS;

export const isTextKind = (kind: FieldKind): kind is TextKind => kind in TEXT_LIMITS;

export const defaultTranslatable = (kind: FieldKind): boolean => DEFAULT_TRANSLATABLE[kind];

/** The schema's limit, never above the kind's own. */
export const textLimit = (kind: TextKind, maxLength: number | undefined): number =>
    Math.min(maxLength ?? TEXT_LIMITS[kind], TEXT_LIMITS[kind]);

/** Link targets editors may type: web pages, mail and phone. */
export const LINK_URL_PATTERN = /^(https?:\/\/[^\s]+|mailto:[^\s]+|tel:\+?[0-9 ()-]+)$/i;

/** A colour value: `#` and six hex digits. */
export const COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

/** A page slug: one lowercase segment, words joined by single hyphens. */
export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
