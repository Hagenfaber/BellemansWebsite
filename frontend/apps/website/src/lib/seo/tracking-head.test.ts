import { describe, expect, it } from 'vitest';
import { buildTrackingHead } from './tracking-head';

describe('buildTrackingHead', () => {
    it('renders GA4 and the verification tag from the globals', () => {
        const head = buildTrackingHead({ googleAnalyticsId: 'G-ABC123XYZ', googleSiteVerification: 'abcDEF123_-xyz' });
        expect(head.meta).toEqual([{ name: 'google-site-verification', content: 'abcDEF123_-xyz' }]);
        expect(head.scripts).toHaveLength(2);
        expect(String(head.scripts[0]?.children)).toContain("gtag('config', 'G-ABC123XYZ');");
        expect(head.scripts[1]).toEqual({
            async: true,
            src: 'https://www.googletagmanager.com/gtag/js?id=G-ABC123XYZ',
        });
    });

    it('renders nothing when both are empty', () => {
        expect(buildTrackingHead({ googleAnalyticsId: '', googleSiteVerification: '' })).toEqual({
            meta: [],
            scripts: [],
        });
    });

    it('refuses ids that could break out of the inline script', () => {
        const head = buildTrackingHead({
            googleAnalyticsId: "G-ABC');alert(1);//",
            googleSiteVerification: '"><script>',
        });
        expect(head).toEqual({ meta: [], scripts: [] });
    });
});
