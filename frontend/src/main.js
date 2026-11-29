import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { registerSW } from 'virtual:pwa-register'
import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/space-grotesk/wght.css'
import './style.css'
import App from './App.vue'
import router from './router'

createApp(App).use(createPinia()).use(router).mount('#app')

// Vite serves an unbundled module graph. Cache the first load before the
// development worker takes control; production uses the build's precache.
async function enableOffline() {
  if (!('serviceWorker' in navigator)) return
  if (
    import.meta.env.DEV &&
    !navigator.serviceWorker.controller &&
    'caches' in window
  ) {
    await document.fonts.ready
    const urls = performance
      .getEntriesByType('resource')
      .map((entry) => new URL(entry.name))
      .filter(
        (url) =>
          url.origin === location.origin && !url.pathname.startsWith('/api/'),
      )
      .map((url) => url.href)
    urls.push(new URL('icon.svg', document.baseURI).href)
    const cache = await caches.open('ironbar-assets')
    await Promise.allSettled([...new Set(urls)].map((url) => cache.add(url)))
  }
  registerSW({ immediate: true })
}
if (document.readyState === 'complete') enableOffline()
else window.addEventListener('load', enableOffline, { once: true })
