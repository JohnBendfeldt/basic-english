/// <reference types="vitest" />
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  server: {
    port: 5174,
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Use existing public/manifest.json instead of generating one
      manifest: false,
      workbox: {
        clientsClaim: true,
        skipWaiting: true,
        cleanupOutdatedCaches: true,
        // Exclude index.html and dynamic audio from precache so HTML is never frozen stale
        globIgnores: ['**/audio/index.json', '**/index.html'],
        navigateFallback: null,
        runtimeCaching: [
          {
            // NetworkFirst for same-origin HTML navigation, never caching OAuth callback params
            urlPattern: ({ request, url }: { request: Request; url: URL }) => {
              if (request.mode !== 'navigate') return false;
              if (url.origin !== self.location.origin) return false;
              const p = url.searchParams;
              if (
                p.has('code') ||
                p.has('state') ||
                p.has('error') ||
                p.has('token') ||
                p.has('access_token') ||
                p.has('id_token') ||
                p.has('refresh_token')
              ) {
                return false;
              }
              return true;
            },
            handler: 'NetworkFirst',
            options: {
              cacheName: 'html-cache',
              networkTimeoutSeconds: 3,
              cacheableResponse: {
                statuses: [200],
              },
              expiration: {
                maxEntries: 12,
                maxAgeSeconds: 7 * 24 * 60 * 60, // 7 Days offline resilience
              },
            },
          },
          {
            urlPattern: ({ url }: { url: URL }) =>
              url.origin === self.location.origin && /\.(?:mp3|wav|mp4)$/i.test(url.pathname),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'english-media',
              cacheableResponse: {
                statuses: [200],
              },
              expiration: {
                maxEntries: 350,
                maxAgeSeconds: 30 * 24 * 60 * 60, // 30 Days
              },
            },
          },
        ],
      },
    }),
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
    css: false,
    testTimeout: 20000,
    env: {
      VITE_SUPABASE_URL: '',
      VITE_SUPABASE_ANON_KEY: '',
    },
  },
});
