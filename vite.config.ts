import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));

/** Kurs und Kursdaten (auch für die Tests), siehe src/course/types.ts */
export const courseAlias = [
  { find: /^@course$/, replacement: at('./src/course/es.ts') },
  { find: /^@course-data\//, replacement: at('./src/data/generated/') },
];

export default defineConfig({
  base: './',
  resolve: { alias: courseAlias },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'Tapa a Tapa – Spanisch lernen',
        short_name: 'Tapa a Tapa',
        description: 'Offline Spanisch lernen, Häppchen für Häppchen (A1 bis B1)',
        lang: 'de',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#fdf8f0',
        theme_color: '#1d4e89',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,json,svg,png,webp,woff2,txt,mp3}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        navigateFallback: 'index.html',
      },
    }),
  ],
  build: { target: 'es2020', chunkSizeWarningLimit: 2000 },
});
