/**
 * Makes Vite and Vitest resolve the shared packages to their source.
 *
 * `@brickhouse/ui` exports each entry under the `source` condition (its `src/`), so an app inside this
 * workspace compiles the package in-tree, gets hot reload and never waits on a package build.
 * `tsconfig.base.json` sets the same condition for `tsc`.
 *
 * The plugin adds `source` to the conditions already in effect rather than replacing them. When nothing
 * is configured, the list repeats Vite's own defaults, because a configured list replaces the default
 * rather than extending it.
 *
 * Stylesheets need an alias instead: Vite and `@tailwindcss/vite` resolve a CSS `@import` with fixed
 * conditions that ignore the list below.
 */
import { fileURLToPath } from 'node:url';

const SOURCE = 'source';
const CLIENT_DEFAULTS = ['module', 'browser', 'development|production'];
const SERVER_DEFAULTS = ['module', 'node', 'development|production'];

const GLOBALS_CSS = fileURLToPath(new URL('./packages/ui/src/styles/globals.css', import.meta.url));

interface ResolveConfig {
    resolve?: { conditions?: string[] };
}

interface ConfigSoFar extends ResolveConfig {
    ssr?: ResolveConfig;
    environments?: Record<string, ResolveConfig | undefined>;
}

/** Vite merges a hook's arrays into the config by concatenation, so an existing list only needs `source`. */
const withSource = (existing: string[] | undefined, defaults: string[]) =>
    existing?.length ? [SOURCE] : [SOURCE, ...defaults];

export const sourceCondition = () => ({
    name: 'brickhouse:source-condition',
    config: (config: ConfigSoFar) => ({
        resolve: {
            conditions: withSource(config.resolve?.conditions, CLIENT_DEFAULTS),
            alias: [{ find: /^@brickhouse\/ui\/styles\/globals\.css$/, replacement: GLOBALS_CSS }],
        },
        ssr: {
            resolve: {
                conditions: withSource(
                    config.ssr?.resolve?.conditions ?? config.environments?.ssr?.resolve?.conditions,
                    SERVER_DEFAULTS,
                ),
            },
        },
    }),
});
