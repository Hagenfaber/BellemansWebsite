// Hardcoded on purpose: this page shows when the CMS that supplies every other text cannot be reached.
const UNAVAILABLE_TITLE = 'Website tijdelijk niet beschikbaar';
const UNAVAILABLE_MESSAGE =
    'De inhoud van de website kan op dit moment niet geladen worden. Probeer het over enkele minuten opnieuw.';

/** Minimal static page for HTTP 503: the Public API is unreachable. */
export const SiteUnavailable = () => (
    <main className="flex min-h-screen items-center justify-center bg-site-primary px-4 text-white">
        <div className="max-w-2xl text-center">
            <h1 className="text-3xl font-bold text-site-accent mb-6">{UNAVAILABLE_TITLE}</h1>
            <p className="text-xl">{UNAVAILABLE_MESSAGE}</p>
        </div>
    </main>
);
