const pad = (value: number): string => String(value).padStart(2, '0');

/** `website-export-2026-12-04.json`, dated in the browser's own time zone. */
export const exportFileName = (date: Date): string =>
    `website-export-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`;
