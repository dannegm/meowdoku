import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

// Vercel says which commit it is building; locally git does.
const commitHash = () => {
    if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7);
    try {
        return execSync('git rev-parse --short=7 HEAD').toString().trim();
    } catch {
        return 'sin git';
    }
};

const commit = commitHash();

// What the server has now, for open apps to compare with theirs.
const versionFile = () => {
    const source = JSON.stringify({ version, commit });

    return {
        name: 'version-file',
        configureServer(server) {
            server.middlewares.use('/version.json', (_, response) => {
                response.setHeader('Content-Type', 'application/json');
                response.end(source);
            });
        },
        generateBundle() {
            this.emitFile({ type: 'asset', fileName: 'version.json', source });
        },
    };
};

export default defineConfig({
    define: {
        __APP_VERSION__: JSON.stringify(version),
        __COMMIT_HASH__: JSON.stringify(commit),
    },
    plugins: [
        versionFile(),
        react(),
        tailwindcss(),
        VitePWA({
            // The player decides when: see components/app/app-update-bubble.jsx.
            registerType: 'prompt',
            includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
            manifest: {
                name: 'Purrdoku',
                short_name: 'Purrdoku',
                description: 'Acomoda un gato por fila, columna y región sin que se toquen.',
                id: '/',
                lang: 'es',
                start_url: '/',
                display: 'standalone',
                background_color: '#22163a',
                theme_color: '#22163a',
                icons: [
                    { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
                    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
                    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
                    {
                        src: '/icons/maskable-512.png',
                        sizes: '512x512',
                        type: 'image/png',
                        purpose: 'maskable',
                    },
                ],
            },
            workbox: {
                navigateFallback: '/index.html',
                // The book is a file, not a page of the app.
                navigateFallbackDenylist: [/\.pdf$/],
                globPatterns: ['**/*.{js,css,html,svg,png,woff,woff2,mp3}'],
                globIgnores: [
                    'og.png',
                    '**/*-{cyrillic,cyrillic-ext,greek,greek-ext,vietnamese,devanagari}-*',
                ],
            },
        }),
    ],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
    server: {
        host: true,
    },
});
