import type { Announcements, ScreenReaderInstructions } from '@dnd-kit/core';
import { localized } from '@/lib/i18n';

/** Where an item is, as screen readers hear it, worded by `words`: "positie 2 van 5". */
const position =
    (words: (place: number, count: number) => string) =>
    (index: number | undefined, count: number): string =>
        index === undefined ? '' : words(index + 1, count);

const nlPosition = position((place, count) => `positie ${place} van ${count}`);
const enPosition = position((place, count) => `position ${place} of ${count}`);

const nl = {
    handle: (label: string) => `${label} verslepen`,
    instructions: {
        draggable:
            'Druk op spatie of Enter om op te pakken. Verplaats met de pijltjestoetsen, zet neer met spatie of Enter, of annuleer met Escape.',
    } satisfies ScreenReaderInstructions,
    announcements: (labelOf: (id: string) => string, indexOf: (id: string) => number | undefined, count: number) =>
        ({
            onDragStart: ({ active }) =>
                `${labelOf(String(active.id))} opgepakt, ${nlPosition(indexOf(String(active.id)), count)}.`,
            onDragOver: ({ active, over }) =>
                over ? `${labelOf(String(active.id))} naar ${nlPosition(indexOf(String(over.id)), count)}.` : '',
            onDragEnd: ({ active, over }) =>
                over
                    ? `${labelOf(String(active.id))} neergezet op ${nlPosition(indexOf(String(over.id)), count)}.`
                    : `${labelOf(String(active.id))} neergezet.`,
            onDragCancel: ({ active }) => `Verplaatsen van ${labelOf(String(active.id))} geannuleerd.`,
        }) satisfies Announcements,
};

const en: typeof nl = {
    handle: (label: string) => `Drag ${label}`,
    instructions: {
        draggable:
            'Press space or Enter to pick up. Move with the arrow keys, drop with space or Enter, or cancel with Escape.',
    },
    announcements: (labelOf: (id: string) => string, indexOf: (id: string) => number | undefined, count: number) => ({
        onDragStart: ({ active }) =>
            `Picked up ${labelOf(String(active.id))}, ${enPosition(indexOf(String(active.id)), count)}.`,
        onDragOver: ({ active, over }) =>
            over ? `${labelOf(String(active.id))} moved to ${enPosition(indexOf(String(over.id)), count)}.` : '',
        onDragEnd: ({ active, over }) =>
            over
                ? `${labelOf(String(active.id))} dropped at ${enPosition(indexOf(String(over.id)), count)}.`
                : `${labelOf(String(active.id))} dropped.`,
        onDragCancel: ({ active }) => `Moving ${labelOf(String(active.id))} cancelled.`,
    }),
};

/** The texts of drag-and-drop: the instructions and what is announced while moving. */
export const SORTABLE_TEXT = localized({ nl, en });
