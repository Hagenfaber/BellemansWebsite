import { intlLocale } from '@/lib/i18n';

/** Formatters follow the admin's UI language; made once per language and kind. */
const cache = new Map<string, Intl.DateTimeFormat | Intl.RelativeTimeFormat>();

const cached = <T extends Intl.DateTimeFormat | Intl.RelativeTimeFormat>(
    kind: string,
    make: (locale: string) => T,
): T => {
    const key = `${kind}:${intlLocale()}`;
    const existing = cache.get(key);
    if (existing) {
        return existing as T;
    }

    const formatter = make(intlLocale());
    cache.set(key, formatter);
    return formatter;
};

const dateTime = () =>
    cached('dateTime', (locale) => new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }));
const date = () => cached('date', (locale) => new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }));
const time = () => cached('time', (locale) => new Intl.DateTimeFormat(locale, { timeStyle: 'short' }));
const relative = () => cached('relative', (locale) => new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }));

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/** "4 dec 2026, 15:02" in the browser's time zone. */
export const formatDateTime = (iso: string): string => dateTime().format(new Date(iso));

export const formatDate = (iso: string): string => date().format(new Date(iso));

/**
 * A calendar day (`YYYY-MM-DD`, no time) as "15 jan 2025", read as a local day so no time zone moves it;
 * anything else is shown as it is.
 */
export const formatCalendarDate = (day: string): string => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
    return match ? date().format(new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))) : day;
};

/** "15:02". */
export const formatTime = (iso: string): string => time().format(new Date(iso));

/** "2 minuten geleden", "gisteren"; older than a week falls back to the date. */
export const formatRelative = (iso: string, now: number): string => {
    const elapsed = new Date(iso).getTime() - now;
    const distance = Math.abs(elapsed);
    if (distance < MINUTE_MS) {
        return relative().format(0, 'second');
    }

    if (distance < HOUR_MS) {
        return relative().format(Math.round(elapsed / MINUTE_MS), 'minute');
    }

    if (distance < DAY_MS) {
        return relative().format(Math.round(elapsed / HOUR_MS), 'hour');
    }

    if (distance < 7 * DAY_MS) {
        return relative().format(Math.round(elapsed / DAY_MS), 'day');
    }

    return formatDate(iso);
};

const SIZE_UNITS = ['B', 'kB', 'MB', 'GB'] as const;
const KILO = 1000;

/** "2,4 MB": decimal units, one decimal from kB up. */
export const formatFileSize = (bytes: number): string => {
    let value = Math.max(bytes, 0);
    let unit = 0;
    while (value >= KILO && unit < SIZE_UNITS.length - 1) {
        value /= KILO;
        unit += 1;
    }

    const digits = unit === 0 ? 0 : 1;
    return `${value.toLocaleString(intlLocale(), { maximumFractionDigits: digits })} ${SIZE_UNITS[unit]}`;
};
