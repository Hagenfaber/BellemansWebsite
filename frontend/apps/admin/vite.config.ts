/// <reference types="vitest/config" />

import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { sourceCondition } from '../../vite-source-condition';

// Brickhouse.Admin.Bff (5301) is the only thing this SPA talks to: it owns the Keycloak round trip,
// holds the session and proxies /api to Brickhouse.Admin.Api. In development Vite forwards these
// paths to it; in production the BFF serves the built SPA itself, so the paths are same-origin there too.
const bffUrl = process.env.ADMIN_BFF_URL ?? 'http://localhost:5301';

// changeOrigin stays false so the Host header (localhost:3001) reaches the BFF unchanged: the OIDC
// redirect_uri is built from it, and Keycloak allows http://localhost:3001/* for exactly this reason.
const bffProxy = {
    target: bffUrl,
    changeOrigin: false,
    secure: false,
};

const BFF_PATHS = ['/api', '/bff', '/signin-oidc', '/signout-callback-oidc'];

const proxy = Object.fromEntries(BFF_PATHS.map((path) => [path, bffProxy]));

const YOAST_URL_SHIM = fileURLToPath(new URL('./src/features/pages/analysis/url-shim.ts', import.meta.url));

/**
 * yoastseo requires Node's `url` module to classify links; in a browser that would be Vite's throwing
 * stub. Only yoastseo's own imports of `url` are pointed at the admin's small `url.parse` shim.
 */
const yoastUrlShim = (): Plugin => ({
    name: 'brickhouse:yoastseo-url-shim',
    enforce: 'pre',
    resolveId: (source, importer) => (source === 'url' && importer?.includes('/yoastseo/') ? YOAST_URL_SHIM : null),
});

const config = defineConfig({
    resolve: { tsconfigPaths: true },
    server: { port: 3001, strictPort: true, proxy },
    // `vite preview` serves the production build; signing in has to work there too.
    preview: { port: 3001, strictPort: true, proxy },
    // The SEO analysis (yoastseo, CommonJS) runs in a module worker. Vite's dependency scan does not
    // follow `new Worker(...)`, so its entry points are pre-bundled explicitly for the dev server; they
    // are one optimised graph, so yoastseo and its translations share one @wordpress/i18n instance.
    worker: { format: 'es', plugins: () => [yoastUrlShim()] },
    optimizeDeps: {
        include: ['yoastseo', 'yoastseo/researcher', 'yoastseo/contract', '@wordpress/i18n'],
        rolldownOptions: { plugins: [yoastUrlShim()] },
    },
    plugins: [
        sourceCondition(),
        yoastUrlShim(),
        tailwindcss(),
        tanstackStart({
            spa: {
                enabled: true,
                prerender: { outputPath: '/index.html' },
            },
        }),
        viteReact(),
    ],
    test: {
        environment: 'node',
        include: ['src/**/*.test.ts'],
    },
});

export default config;
