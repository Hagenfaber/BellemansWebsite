import { describe, expect, it } from 'vitest';
import type { Redirect } from '../types';
import { filterRedirects } from './filter-redirects';

const redirect = (fromPath: string, toPath: string): Redirect => ({
    id: fromPath,
    fromPath,
    toPath,
    statusCode: 301,
    automatic: false,
    createdAt: '2026-12-01T10:00:00Z',
    createdBy: 'Jonas',
    hitCount: 0,
    lastHitAt: null,
});

const redirects = [redirect('/oude-pagina', '/over'), redirect('/en/old', '/en/about'), redirect('/actie', '/contact')];

const fromPaths = (found: Redirect[]) => found.map((item) => item.fromPath);

describe('filterRedirects', () => {
    it('returns everything for an empty search', () => {
        expect(fromPaths(filterRedirects(redirects, '  '))).toEqual(['/oude-pagina', '/en/old', '/actie']);
    });

    it('matches the from path', () => {
        expect(fromPaths(filterRedirects(redirects, 'oude'))).toEqual(['/oude-pagina']);
    });

    it('matches the to path', () => {
        expect(fromPaths(filterRedirects(redirects, 'contact'))).toEqual(['/actie']);
    });

    it('ignores case and surrounding spaces', () => {
        expect(fromPaths(filterRedirects(redirects, ' /EN/ '))).toEqual(['/en/old']);
    });

    it('finds nothing for a search no path contains', () => {
        expect(filterRedirects(redirects, '/bestaat-niet')).toEqual([]);
    });
});
