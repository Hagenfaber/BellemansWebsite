import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';

// Refreshes the Dutch messages of the SEO analysis. yoastseo ships English only; its translations live
// in the WordPress.org project of the Yoast SEO plugin (GPL-2.0+), text domain `wordpress-seo`. That
// project holds every string of the plugin, so only the ones yoastseo's build contains are kept.
//
// Usage (from frontend/apps/admin): bun run scripts/update-yoast-translations.ts
// Run it after upgrading yoastseo, and commit the changed JSON.

const LOCALES = ['nl'] as const;

const exportUrl = (locale: string) =>
    `https://translate.wordpress.org/projects/wp-plugins/wordpress-seo/stable/${locale}/default/export-translations/?format=jed1x`;

const outputPath = (locale: string) =>
    resolve(import.meta.dirname, '..', 'src/features/pages/analysis/translations', `wordpress-seo-${locale}.json`);

type JedMessages = Record<string, unknown>;

type Jed1x = { locale_data?: { messages?: JedMessages } };

const require = createRequire(import.meta.url);

const javascriptFiles = (directory: string): string[] =>
    readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        const path = join(directory, entry.name);
        if (entry.isDirectory()) {
            return javascriptFiles(path);
        }

        return entry.name.endsWith('.js') ? [path] : [];
    });

/** All of yoastseo's compiled code as one string, to look the message ids up in. */
const yoastSource = (): string => {
    const build = join(dirname(require.resolve('yoastseo/package.json')), 'build');
    return javascriptFiles(build)
        .map((file) => readFileSync(file, 'utf8'))
        .join('\n');
};

/** A message id as it appears in a compiled string literal; a context prefix (`ctx\u0004id`) is dropped. */
const literalOf = (key: string): string => {
    const id = key.includes('\u0004') ? (key.split('\u0004')[1] ?? key) : key;
    return JSON.stringify(id).slice(1, -1);
};

const filterMessages = (messages: JedMessages, source: string): JedMessages => {
    const header = messages[''];
    const kept = Object.entries(messages).filter(([key]) => key !== '' && source.includes(literalOf(key)));
    return { '': header, ...Object.fromEntries(kept.sort(([a], [b]) => a.localeCompare(b))) };
};

const source = yoastSource();
for (const locale of LOCALES) {
    const response = await fetch(exportUrl(locale));
    if (!response.ok) {
        throw new Error(`${exportUrl(locale)} answered ${response.status}`);
    }

    const messages = ((await response.json()) as Jed1x).locale_data?.messages;
    if (!messages) {
        throw new Error(`${exportUrl(locale)} has no locale_data.messages`);
    }

    const filtered = filterMessages(messages, source);
    writeFileSync(outputPath(locale), `${JSON.stringify(filtered, null, 4)}\n`);
    console.log(`${locale}: kept ${Object.keys(filtered).length - 1} of ${Object.keys(messages).length - 1} messages`);
}
