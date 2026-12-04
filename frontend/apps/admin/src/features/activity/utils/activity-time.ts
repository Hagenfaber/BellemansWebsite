import { formatRelative } from '@/lib/format';

/**
 * How long ago an entry happened, never in the future: the clock only ticks every minute and the
 * server's clock may run ahead of the browser's, so an entry newer than `now` reads as "nu".
 */
export const activityTime = (at: string, now: number): string => formatRelative(at, Math.max(now, Date.parse(at)));
