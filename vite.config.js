import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Service worker: guarda o app inteiro (JS, CSS, fontes e mapa de reserva) e os tiles do
// OpenStreetMap que o celular já abriu. Nada de /api: dados e sessão vêm sempre do servidor.
// Sem internet, o plano B é o build com VITE_API_SIMULADA=true, que traz os JSON no app.
//
// Em desenvolvimento, /api vai para a API local em HTTPS (os cookies da sessão são Secure).
const API_LOCAL = process.env.MARE_API_URL || 'https://localhost:7280';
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
        navigateFallbackDenylist: [/^\/ilustrado/, /^\/api(\/|$)/],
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
            urlPattern: /^https:\/\/server\.arcgisonline\.com\/ArcGIS\/rest\/services\/(World_Imagery|Reference\/World_Boundaries_and_Places)\/.*/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'tiles-satelite',
              expiration: { maxEntries: 600, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  server: {
    proxy: { '/api': { target: API_LOCAL, changeOrigin: true, secure: false } },
  },
  preview: {
    proxy: { '/api': { target: API_LOCAL, changeOrigin: true, secure: false } },
  },
  build: { target: 'es2019', chunkSizeWarningLimit: 600 },
});
