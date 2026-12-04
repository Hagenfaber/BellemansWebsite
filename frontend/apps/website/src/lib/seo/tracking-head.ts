import type { JSX } from 'react';
import type { SiteGlobals } from '@/lib/site/globals';

type TrackingHead = {
    meta: JSX.IntrinsicElements['meta'][];
    scripts: JSX.IntrinsicElements['script'][];
};

/** A GA4 measurement id goes into an inline script, so only the documented format may pass. */
const GA4_ID_PATTERN = /^G-[A-Z0-9]{4,20}$/;
const VERIFICATION_PATTERN = /^[A-Za-z0-9_-]{10,100}$/;

const googleAnalyticsScripts = (id: string): TrackingHead['scripts'] => [
    {
        children: [
            'window.dataLayer = window.dataLayer || [];',
            'function gtag(){dataLayer.push(arguments);}',
            "gtag('js', new Date());",
            `gtag('config', '${id}');`,
        ].join('\n'),
    },
    { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${id}` },
];

/** Google Analytics 4 and the Search Console verification of the site; nothing when they are empty or invalid. */
export const buildTrackingHead = (globals: Pick<SiteGlobals, 'googleAnalyticsId' | 'googleSiteVerification'>) => {
    const id = globals.googleAnalyticsId.trim();
    const verification = globals.googleSiteVerification.trim();

    return {
        meta: VERIFICATION_PATTERN.test(verification)
            ? [{ name: 'google-site-verification', content: verification }]
            : [],
        scripts: GA4_ID_PATTERN.test(id) ? googleAnalyticsScripts(id) : [],
    } satisfies TrackingHead;
};
