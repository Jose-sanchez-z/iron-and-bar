<script setup>
import { Timer, SkipForward } from 'lucide-vue-next'
import { useTimerStore } from '../../stores/useTimerStore'
const timer = useTimerStore()
</script>
<template>
  <aside v-if="timer.end" class="rest-bar">
    <Timer class="lime" />
    <div>
      <small>Descanso</small>
      <strong>
        {{ Math.floor(timer.left / 60) }}:{{
          String(timer.left % 60).padStart(2, '0')
        }}
      </strong>
    </div>
    <button class="soft" @click="timer.change(-15)">−15 s</button>
    <button class="soft" @click="timer.change(30)">+30 s</button>
    <button
      class="icon-btn"
      aria-label="Saltar descanso"
      title="Saltar descanso"
      @click="timer.stop"
    >
      <SkipForward :size="18" />
    </button>
  </aside>
</template>
