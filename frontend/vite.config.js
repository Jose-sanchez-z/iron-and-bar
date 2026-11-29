import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'
import { VitePWA } from 'vite-plugin-pwa'
const proxy = {
  '/api': { target: 'http://127.0.0.1:3001', changeOrigin: true },
}
export default defineConfig({
  base: './',
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy,
    fs: {
      allow: ['./', '../node_modules/', '../backend/src/db/seedData.js'].map(
        (path) => fileURLToPath(new URL(path, import.meta.url)),
      ),
    },
  },
  preview: { proxy },
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: { enabled: true },
      includeAssets: ['icon.svg', 'icon-180.png'],
      manifest: {
        id: './',
        name: 'Iron & Bar',
        short_name: 'Iron & Bar',
        lang: 'es',
        start_url: './',
        scope: './',
        display: 'standalone',
        theme_color: '#0A0A0A',
        background_color: '#0A0A0A',
        icons: [192, 512].map((s) => ({
          src: 'icon-' + s + '.png',
          sizes: s + 'x' + s,
          type: 'image/png',
          purpose: 'any',
        })),
      },
      workbox: {
        globPatterns: ['**/*.{html,js,css,svg,webp,woff2,png}'],
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          {
            urlPattern: ({ url, request }) =>
              url.origin === self.location.origin &&
              !url.pathname.startsWith('/api/') &&
              ['script', 'style', 'font', 'image'].includes(
                request.destination,
              ),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'ironbar-assets',
              matchOptions: { ignoreVary: true },
            },
          },
        ],
      },
    }),
  ],
})
