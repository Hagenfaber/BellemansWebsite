import { type UiLocale, uiLocale } from './ui-locale';

/**
 * One text module in every UI language, read as if it were one object: `TEXT.heading` gives the
 * current language's heading. Resolved on every access, so code outside React (validation, toasts,
 * formatting) speaks the same language as the components.
 */
export const localized = <T extends object>(dictionaries: Record<UiLocale, T>, locale: () => UiLocale = uiLocale): T =>
    new Proxy({} as T, {
        get: (_target, property) => Reflect.get(dictionaries[locale()], property),
        has: (_target, property) => Reflect.has(dictionaries[locale()], property),
        ownKeys: () => Reflect.ownKeys(dictionaries[locale()]),
        getOwnPropertyDescriptor: (_target, property) => {
            const descriptor = Reflect.getOwnPropertyDescriptor(dictionaries[locale()], property);
            return descriptor ? { ...descriptor, configurable: true } : undefined;
        },
    });
