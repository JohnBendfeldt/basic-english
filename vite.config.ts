/// <reference types="vitest" />
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const CLOUDFLARE_BEACON_URL = 'https://static.cloudflareinsights.com/beacon.min.js';
const CLOUDFLARE_TOKEN_PATTERN = /^[A-Za-z0-9_-]{16,128}$/;

function sanitizeCloudflareAnalyticsToken(raw: string | undefined): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  return CLOUDFLARE_TOKEN_PATTERN.test(trimmed) ? trimmed : '';
}

function cloudflareWebAnalyticsPlugin(): Plugin {
  let token = '';
  return {
    name: 'cloudflare-web-analytics',
    apply: 'build',
    configResolved(config) {
      token = sanitizeCloudflareAnalyticsToken(
        config.env?.VITE_CF_WEB_ANALYTICS_TOKEN ?? process.env.VITE_CF_WEB_ANALYTICS_TOKEN
      );
    },
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        if (!token || html.includes(CLOUDFLARE_BEACON_URL)) {
          return html;
        }
        const tag = `<script type="module" src="${CLOUDFLARE_BEACON_URL}" data-cf-beacon='{"token":"${token}"}'></script>`;
        return html.replace(/<\/body>/i, () => `    ${tag}\n  </body>`);
      },
    },
  };
}

export default defineConfig({
  server: {
    port: 5174,
  },
  plugins: [
    react(),
    cloudflareWebAnalyticsPlugin(),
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
      VITE_CF_WEB_ANALYTICS_TOKEN: '',
    },
  },
});
