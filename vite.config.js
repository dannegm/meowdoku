import { fileURLToPath, URL } from 'node:url';

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
    plugins: [
        react(),
        tailwindcss(),
        VitePWA({
            registerType: 'autoUpdate',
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
                globPatterns: ['**/*.{js,css,html,svg,png,woff,woff2}'],
                globIgnores: [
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
