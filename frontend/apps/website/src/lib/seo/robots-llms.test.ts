import { describe, expect, it } from 'vitest';
import { LANGUAGES, SITE_URL } from '@/lib/site/test-fixtures';
import { buildLlmsTxt } from './llms';
import { buildRobotsTxt } from './robots';
import { getSiteUrl } from './site-url.server';

describe('buildRobotsTxt', () => {
    it('allows everything but the preview and points at the sitemap', () => {
        expect(buildRobotsTxt(SITE_URL)).toBe(
            'User-agent: *\nAllow: /\nDisallow: /preview\n\nSitemap: https://www.example.be/sitemap.xml\n',
        );
    });
});

describe('getSiteUrl', () => {
    it('defaults to the local development origin', () => {
        expect(getSiteUrl({})).toBe('http://localhost:3000');
    });

    it('reads SITE_URL without a trailing slash', () => {
        expect(getSiteUrl({ SITE_URL: 'http://localhost:3000/' })).toBe('http://localhost:3000');
    });
});

describe('buildLlmsTxt', () => {
    const llms = buildLlmsTxt({
        siteUrl: SITE_URL,
        defaultLanguage: 'nl',
        languages: LANGUAGES,
        globals: {
            siteName: 'Voorbeeld',
            organizationDescription: 'Een voorbeeldorganisatie',
            llmsPagesTitle: "Pagina's",
            llmsLanguagesTitle: 'Talen',
        },
        pages: [
            { path: '/', title: 'Home', description: 'Aanbod individuele atleten' },
            { path: '/over', title: 'Over', description: '' },
        ],
    });

    it('starts with the site name and summary', () => {
        expect(llms.startsWith('# Voorbeeld\n\n> Een voorbeeldorganisatie\n')).toBe(true);
    });

    it('lists every page with title, absolute URL and description when there is one', () => {
        expect(llms).toContain("## Pagina's\n\n- [Home](https://www.example.be/): Aanbod individuele atleten\n");
        expect(llms).toContain('- [Over](https://www.example.be/over)\n');
    });

    it('lists the published languages by their home page', () => {
        expect(llms).toContain(
            '## Talen\n\n- [Nederlands](https://www.example.be/)\n- [English](https://www.example.be/en)',
        );
    });
});
