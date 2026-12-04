// Hardcoded on purpose: shown to editors inside the admin when the preview token is missing or expired,
// which is exactly when the site's texts and theme cannot be loaded.
const EXPIRED_TITLE = 'Voorbeeld verlopen';
const EXPIRED_MESSAGE = 'Deze voorbeeldweergave is niet meer geldig. Vernieuw het voorbeeld in de beheeromgeving.';

export const PreviewExpired = () => (
    <main className="flex min-h-screen items-center justify-center bg-site-primary px-4 text-white">
        <div className="max-w-2xl text-center">
            <h1 className="text-3xl font-bold text-site-accent mb-6">{EXPIRED_TITLE}</h1>
            <p className="text-xl">{EXPIRED_MESSAGE}</p>
        </div>
    </main>
);
