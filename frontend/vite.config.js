import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      manifest: false,
      // Only list non-globbed static files; *.png in dist/ are already matched by globPatterns
      includeAssets: ['manifest.webmanifest'],
      workbox: {
        // Cache only safe static application shell assets
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff2}'],
        globIgnores: ['**/node_modules/**/*', 'sw.js', 'workbox-*.js'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        // Safe prompt-based updates: never force-activate while a student is in an exam
        skipWaiting: false,
        clientsClaim: false,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [
          /^\/api(\/|$)/,
          /^\/auth(\/|$)/,
          /^\/\.well-known(\/|$)/,
          /^\/manifest\.webmanifest$/,
          /^\/sw\.js$/
        ],
        runtimeCaching: [
          {
            // Never cache same-origin API, auth, wallet, payment, exam, attempt, proctoring, AI, or student routes
            urlPattern: ({ url }) =>
              url.origin === self.location.origin &&
              /^\/(?:api|auth|me|exams|attempts|payments|proctoring|leaderboard|leaderboards|teacher|admin|superadmin|ai|courses|questions|exam-patterns|support|landing-content|health)(?:\/|$)/i.test(url.pathname),
            handler: 'NetworkOnly'
          },
          {
            // Never cache cross-origin APIs (e.g. Render), payments (Razorpay), MediaPipe WASM/models, or third-party data
            urlPattern: ({ url }) =>
              url.origin !== self.location.origin &&
              !url.hostname.endsWith('fonts.googleapis.com') &&
              !url.hostname.endsWith('fonts.gstatic.com'),
            handler: 'NetworkOnly'
          },
          {
            // Static Google Fonts stylesheet
            urlPattern: ({ url }) => url.hostname === 'fonts.googleapis.com',
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'meritx-google-fonts-css',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 30
              }
            }
          },
          {
            // Static Google Fonts webfonts
            urlPattern: ({ url }) => url.hostname === 'fonts.gstatic.com',
            handler: 'CacheFirst',
            options: {
              cacheName: 'meritx-google-fonts-webfonts',
              cacheableResponse: {
                statuses: [0, 200]
              },
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 24 * 365
              }
            }
          }
        ]
      },
      devOptions: {
        enabled: false
      }
    })
  ],
  server: {
    host: 'localhost',
    port: 5174,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  },
  preview: {
    host: 'localhost',
    port: 4173,
    strictPort: true
  }
});
