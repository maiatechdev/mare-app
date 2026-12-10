import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Service worker: guarda o app inteiro (JS, CSS, fontes, dados e mapa de reserva)
// e os tiles do OpenStreetMap que o celular já abriu, para a demo sobreviver
// a uma queda da internet do evento.
export default defineConfig({
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,svg,png,jpg,json,geojson}'],
        globIgnores: ['ilustrado/**'],
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/^\/ilustrado/],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/tile\.openstreetmap\.org\/.*/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'tiles-osm',
              expiration: { maxEntries: 600, maxAgeSeconds: 60 * 60 * 24 * 14 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/server\.arcgisonline\.com\/ArcGIS\/rest\/services\/World_Imagery\/.*/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'tiles-satelite',
              expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  build: { target: 'es2019', chunkSizeWarningLimit: 600 },
});
