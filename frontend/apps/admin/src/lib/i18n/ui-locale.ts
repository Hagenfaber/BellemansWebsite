/** The languages the admin itself speaks; the site's content languages are a separate matter. */
export const UI_LOCALES = ['nl', 'en'] as const;

export type UiLocale = (typeof UI_LOCALES)[number];

export const DEFAULT_UI_LOCALE: UiLocale = 'nl';

/** The locale for dates and numbers per UI language. */
export const INTL_LOCALES: Record<UiLocale, string> = {
    nl: 'nl-BE',
    en: 'en-GB',
};

const STORAGE_KEY = 'admin.ui-locale';

type LocaleStorage = Pick<Storage, 'getItem' | 'setItem'>;

const isUiLocale = (value: unknown): value is UiLocale => UI_LOCALES.includes(value as UiLocale);

const browserStorage = (): LocaleStorage | undefined =>
    typeof window === 'undefined' ? undefined : window.localStorage;

/** The user's choice from this browser, else the default (also outside a browser, e.g. in tests). */
export const readUiLocale = (storage: LocaleStorage | undefined = browserStorage()): UiLocale => {
    const stored = storage?.getItem(STORAGE_KEY);
    return isUiLocale(stored) ? stored : DEFAULT_UI_LOCALE;
};

let current: UiLocale | undefined;

/** The admin's language for this page load. Read once, so every text in one render agrees. */
export const uiLocale = (): UiLocale => {
    current ??= readUiLocale();
    return current;
};

export const intlLocale = (): string => INTL_LOCALES[uiLocale()];

/** Remembers the choice in this browser; the page reloads so every text and format follows it. */
export const storeUiLocale = (locale: UiLocale, storage: LocaleStorage | undefined = browserStorage()): void => {
    storage?.setItem(STORAGE_KEY, locale);
};
