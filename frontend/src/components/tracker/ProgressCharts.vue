<script setup>
import { computed, ref, watch } from 'vue'
import { Line, Bar } from 'vue-chartjs'
import {
  Chart,
  LineElement,
  PointElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Filler,
} from 'chart.js'
import { e1rm } from '../../services/api'
Chart.register(
  LineElement,
  PointElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Filler,
)
const props = defineProps({ sessions: Array }),
  selected = ref('')
const choices = computed(() => [
  ...new Map(
    props.sessions
      .flatMap((s) => s.logs)
      .filter((l) => l.unit === 'reps' && l.weight > 0)
      .map((l) => [l.exercise_key, l.name]),
  ).entries(),
])
watch(
  choices,
  (x) => {
    if (!x.some(([k]) => k === selected.value)) selected.value = x[0]?.[0] || ''
  },
  { immediate: true },
)
const label = (s) =>
  new Date(s.date).toLocaleDateString('es-CO', {
    month: 'short',
    day: 'numeric',
  })
const volume = computed(() => ({
  labels: props.sessions.map(label),
  datasets: [
    {
      label: 'Volumen (kg)',
      data: props.sessions.map((s) => s.total_volume),
      backgroundColor: '#a3e635',
      borderRadius: 4,
      maxBarThickness: 35,
    },
  ],
}))
const force = computed(() => {
  const rows = props.sessions
    .map((s) => ({
      s,
      logs: s.logs.filter((l) => l.exercise_key === selected.value),
    }))
    .filter((x) => x.logs.length)
  return {
    labels: rows.map((x) => label(x.s)),
    datasets: [
      {
        label: '1RM estimado (kg)',
        data: rows.map(
          (x) => Math.round(10 * Math.max(...x.logs.map(e1rm))) / 10,
        ),
        borderColor: '#f59e0b',
        backgroundColor: '#f59e0b1a',
        fill: true,
        tension: 0.2,
        pointRadius: 4,
      },
    ],
  }
})
const options = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    x: { ticks: { color: '#a1a1aa' }, grid: { display: false } },
    y: {
      beginAtZero: true,
      ticks: { color: '#a1a1aa' },
      grid: { color: '#26262a' },
    },
  },
}
</script>
<template>
  <div class="charts">
    <section class="panel">
      <h2>Volumen por sesión</h2>
      <div class="chart">
        <Bar
          :data="volume"
          :options="options"
          aria-label="Gráfica de volumen por sesión"
        />
      </div>
    </section>
    <section class="panel">
      <h2>Fuerza estimada · 1RM</h2>
      <label v-if="choices.length" class="select-wrap">
        <select v-model="selected" aria-label="Ejercicio para 1RM">
          <option v-for="[key, name] in choices" :key="key" :value="key">
            {{ name }}
          </option>
        </select>
      </label>
      <div v-if="choices.length" class="chart">
        <Line
          :data="force"
          :options="options"
          aria-label="Gráfica de fuerza estimada"
        />
      </div>
      <p v-else>
        Registra una serie con peso y repeticiones para calcular tu 1RM.
      </p>
    </section>
  </div>
</template>
