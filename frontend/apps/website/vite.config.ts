/// <reference types="vitest/config" />

import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { sourceCondition } from '../../vite-source-condition';

// SSR stays on (no `spa` option): every page is rendered on the server with its CMS content, and only
// the server talks to the Public API (PUBLIC_API_URL), never the browser.
const config = defineConfig({
    resolve: { tsconfigPaths: true },
    server: { port: 3000 },
    plugins: [sourceCondition(), tailwindcss(), tanstackStart(), viteReact()],
    test: {
        environment: 'node',
        include: ['src/**/*.test.ts'],
    },
});

export default config;
