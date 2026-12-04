import type { ListItem, Values } from '../types';
import { toListItems } from './parse-documents';

/** Moves the element at `from` to `to`; an index out of range leaves the array as it is. */
export const moveElement = <T>(items: readonly T[], from: number, to: number): T[] => {
    if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) {
        return [...items];
    }

    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved as T);
    return next;
};

const withItems = (values: Values, listField: string, items: ListItem[]): Values => ({ ...values, [listField]: items });

export const listItems = (values: Values, listField: string): ListItem[] => toListItems(values[listField]);

export const insertListItem = (values: Values, listField: string, item: ListItem, index?: number): Values => {
    const items = listItems(values, listField);
    const at = index === undefined ? items.length : Math.max(0, Math.min(index, items.length));
    return withItems(values, listField, [...items.slice(0, at), item, ...items.slice(at)]);
};

export const removeListItem = (values: Values, listField: string, itemId: string): Values =>
    withItems(
        values,
        listField,
        listItems(values, listField).filter((item) => item.id !== itemId),
    );

export const moveListItem = (values: Values, listField: string, from: number, to: number): Values =>
    withItems(values, listField, moveElement(listItems(values, listField), from, to));

/** Puts a copy (with `newId`) right after the original. */
export const duplicateListItem = (values: Values, listField: string, itemId: string, newId: string): Values => {
    const items = listItems(values, listField);
    const index = items.findIndex((item) => item.id === itemId);
    const original = items[index];
    if (!original) {
        return values;
    }

    return insertListItem(values, listField, { ...original, id: newId }, index + 1);
};

/** Applies `update` to one item's values. */
export const updateListItem = (
    values: Values,
    listField: string,
    itemId: string,
    update: (itemValues: Values) => Values,
): Values =>
    withItems(
        values,
        listField,
        listItems(values, listField).map((item) =>
            item.id === itemId ? { ...item, values: update(item.values) } : item,
        ),
    );
