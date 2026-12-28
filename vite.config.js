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
            includeAssets: ['favicon.svg'],
            manifest: {
                name: 'Meowdoku',
                short_name: 'Meowdoku',
                description: 'Acomoda un gato por fila, columna y región sin que se toquen.',
                lang: 'es',
                start_url: '/',
                display: 'standalone',
                background_color: '#141218',
                theme_color: '#141218',
                icons: [
                    { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
                ],
            },
            workbox: {
                navigateFallback: '/index.html',
                globPatterns: ['**/*.{js,css,html,svg,woff,woff2}'],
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
