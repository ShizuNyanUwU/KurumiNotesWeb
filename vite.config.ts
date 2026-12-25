import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  resolve: {
    alias: {
      'brotli-wasm-web': resolve(
        __dirname,
        'node_modules/brotli-wasm/pkg.web/brotli_wasm.js',
      ),
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/icon.svg', 'icons/unknown.svg', 'wasm/*.wasm'],
      manifest: {
        name: 'KurumiNote',
        short_name: 'KurumiNote',
        description: 'Princess Connect! Re:Dive Database',
        display: 'standalone',
        theme_color: '#6366f1',
        background_color: '#0f172a',
        start_url: './',
        icons: [
          {
            src: './icons/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,wasm,json}'],
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
        navigateFallback: 'index.html',
      },
    }),
  ],
  worker: {
    format: 'es',
  },
  optimizeDeps: {
    exclude: ['brotli-wasm'],
  },
  build: {
    target: 'es2022',
  },
  test: {
    environment: 'node',
    globals: true,
  },
});
