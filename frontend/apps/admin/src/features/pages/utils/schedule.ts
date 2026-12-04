const pad = (value: number): string => String(value).padStart(2, '0');

/** An ISO instant as a `datetime-local` value in the browser's time zone, e.g. `2026-12-05T09:30`. */
export const toLocalInputValue = (iso: string): string => {
    const date = new Date(iso);
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

/** A `datetime-local` value (browser time zone) as an ISO instant; undefined when it is not a date. */
export const fromLocalInputValue = (value: string): string | undefined => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

/** A default suggestion: tomorrow at nine, local time. */
export const suggestedScheduleValue = (now: number): string => {
    const date = new Date(now);
    date.setDate(date.getDate() + 1);
    date.setHours(9, 0, 0, 0);
    return toLocalInputValue(date.toISOString());
};

export const isInFuture = (iso: string | undefined, now: number): iso is string =>
    iso !== undefined && new Date(iso).getTime() > now;
