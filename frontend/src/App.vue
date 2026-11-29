<script setup>
import { onMounted, onUnmounted, watch } from 'vue'
import { Check, WifiOff } from 'lucide-vue-next'
import Navbar from './components/layout/Navbar.vue'
import MobileBottomNav from './components/layout/MobileBottomNav.vue'
import RestTimerFloatingBar from './components/layout/RestTimerFloatingBar.vue'
import { useAuthStore } from './stores/useAuthStore'
import { useExerciseStore } from './stores/useExerciseStore'
import { useWorkoutStore } from './stores/useWorkoutStore'
const auth = useAuthStore(),
  work = useWorkoutStore(),
  library = useExerciseStore()
let interval, timeout
watch(
  () => auth.scope,
  (email) => work.open(email),
  { immediate: true },
)
watch(
  () => work.message,
  (msg) => {
    clearTimeout(timeout)
    if (msg) timeout = setTimeout(() => (work.message = ''), 3000)
  },
)
function refresh() {
  library.refresh()
  work.sync()
}
function offline() {
  library.online = false
}
onMounted(() => {
  refresh()
  window.addEventListener('online', refresh)
  window.addEventListener('offline', offline)
  interval = setInterval(refresh, 30000)
})
onUnmounted(() => {
  clearInterval(interval)
  clearTimeout(timeout)
  window.removeEventListener('online', refresh)
  window.removeEventListener('offline', offline)
})
</script>
<template>
  <Navbar />
  <main class="container-app">
    <div v-if="!library.online" class="offline">
      <WifiOff :size="15" />
      Modo sin conexión · Tus cambios se guardan en este dispositivo.
    </div>
    <RouterView />
  </main>
  <MobileBottomNav />
  <RestTimerFloatingBar />
  <Transition name="fade">
    <div v-if="work.message" class="toast" role="status">
      <Check :size="17" />
      {{ work.message }}
    </div>
  </Transition>
</template>
