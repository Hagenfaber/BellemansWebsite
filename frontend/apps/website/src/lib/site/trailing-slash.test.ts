import { describe, expect, it } from 'vitest';
import { trailingSlashLocation } from './trailing-slash';

/** As the server sees a request: the raw path appended to the origin (not resolved against it). */
const at = (path: string) => trailingSlashLocation(new URL(`http://localhost:3000${path}`));

describe('trailingSlashLocation', () => {
    it('drops the trailing slash and keeps the query string', () => {
        expect(at('/over/')).toBe('/over');
        expect(at('/over/?x=1')).toBe('/over?x=1');
        expect(at('/en/over/')).toBe('/en/over');
        expect(at('/en/')).toBe('/en');
        expect(at('/over///')).toBe('/over');
    });

    it('leaves the root and canonical paths alone', () => {
        expect(at('/')).toBeUndefined();
        expect(at('/?x=1')).toBeUndefined();
        expect(at('/over')).toBeUndefined();
        expect(at('/sitemap.xml')).toBeUndefined();
    });

    it('never redirects to another host', () => {
        expect(at('//evil.example/')).toBe('/evil.example');
        expect(at('///evil.example/x/')).toBe('/evil.example/x');
        expect(at('//')).toBe('/');
    });
});
