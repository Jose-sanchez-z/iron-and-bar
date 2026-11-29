<script setup>
import { computed } from 'vue'
import { ChartNoAxesCombined } from 'lucide-vue-next'
import { useWorkoutStore } from '../stores/useWorkoutStore'
import { number } from '../services/api'
import ProgressCharts from '../components/tracker/ProgressCharts.vue'
const work = useWorkoutStore()
const sessions = computed(() =>
  [...work.sessions].sort((a, b) => a.date.localeCompare(b.date)),
)
const month = computed(
  () =>
    sessions.value.filter(
      (s) =>
        new Date(s.date).getMonth() === new Date().getMonth() &&
        new Date(s.date).getFullYear() === new Date().getFullYear(),
    ).length,
)
const streak = computed(() => {
  const dates = new Set(
      sessions.value.map((s) => new Date(s.date).toDateString()),
    ),
    day = new Date()
  if (!dates.has(day.toDateString())) day.setDate(day.getDate() - 1)
  let n = 0
  while (dates.has(day.toDateString())) {
    n++
    day.setDate(day.getDate() - 1)
  }
  return n
})
</script>
<template>
  <div class="page-head">
    <div class="eyebrow">
      <span class="line" />
      HISTORIAL DE ENTRENAMIENTO
    </div>
    <h1>
      Mi
      <em>progreso</em>
    </h1>
    <p>Consulta tu volumen de trabajo y la evolución de tu fuerza.</p>
  </div>
  <div class="kpis">
    <div>
      <small>Sesiones del mes</small>
      <strong>{{ month }}</strong>
    </div>
    <div>
      <small>Volumen acumulado</small>
      <strong>
        {{ number(sessions.reduce((sum, s) => sum + s.total_volume, 0)) }}
        <em>kg</em>
      </strong>
    </div>
    <div>
      <small>Racha actual</small>
      <strong>
        {{ streak }}
        <em>{{ streak === 1 ? 'día' : 'días' }}</em>
      </strong>
    </div>
  </div>
  <ProgressCharts v-if="sessions.length" :sessions="sessions" />
  <div v-else class="empty">
    <ChartNoAxesCombined />
    <h3>Tu historial empieza aquí</h3>
    <p>Finaliza tu primer entrenamiento para ver tus gráficas.</p>
    <RouterLink to="/rutina" class="primary">Ir a mi rutina</RouterLink>
  </div>
  <section v-if="sessions.length" class="panel history">
    <h2>Sesiones recientes</h2>
    <div v-for="s in [...sessions].reverse()" :key="s.id" class="plan-row">
      <b>{{ s.name }}</b>
      <span>
        {{ new Date(s.date).toLocaleDateString('es-CO') }} ·
        {{ s.logs.length }} series · {{ number(s.total_volume) }} kg
      </span>
    </div>
  </section>
</template>
