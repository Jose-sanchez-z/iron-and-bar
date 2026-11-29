<script setup>
import { computed, ref, onMounted, onUnmounted, useId } from 'vue'
import { Play, Pause, Gauge } from 'lucide-vue-next'
import { landmarks } from './poses'
const props = defineProps({ exercise: Object })
const grid = useId(),
  play = ref(true),
  speed = ref(1),
  time = ref(0.19)
const k = computed(() => props.exercise.animation_key)
const iso = computed(() => props.exercise.tempo === 'Isometría')
const phase = computed(() =>
  iso.value || (time.value > 0.42 && time.value < 0.55)
    ? 'ISOMÉTRICA'
    : time.value <= 0.42
      ? 'CONCÉNTRICA'
      : 'EXCÉNTRICA',
)
const t = computed(() =>
  time.value <= 0.42
    ? time.value / 0.42
    : time.value < 0.55
      ? 1
      : 1 - (time.value - 0.55) / 0.45,
)
const p = computed(() =>
  landmarks(k.value, (1 - Math.cos(t.value * Math.PI)) / 2),
)
const loadPoint = computed(() => p.value[k.value === 'squat' ? 1 : 3])
const accent = computed(() =>
  props.exercise.discipline === 'GYM' ? '#F59E0B' : '#A3E635',
)
const segments = [
  [1, 4, 15],
  [4, 5, 10],
  [5, 6, 7],
  [1, 2, 8],
  [2, 3, 6],
]
const limbs = computed(() =>
  segments.map(([a, b, w]) => {
    const start = p.value[a],
      end = p.value[b],
      dx = end.x - start.x,
      dy = end.y - start.y
    const d = Math.hypot(dx, dy),
      r = w * 0.65
    return {
      transform:
        'translate(' +
        start.x +
        ' ' +
        start.y +
        ') rotate(' +
        (Math.atan2(dy, dx) * 180) / Math.PI +
        ')',
      outline: `M0 ${-r * 0.72} Q${d * 0.34} ${-r * 1.7} ${d * 0.76} ${-r * 0.67} L${d} ${-r * 0.42} Q${d + 3} 0 ${d} ${r * 0.45} Q${d * 0.44} ${r * 0.68} ${d * 0.29} ${r * 1.16} Q0 ${r * 1.4} 0 ${-r * 0.72}Z`,
      muscle: `M2 ${-r * 0.45} Q${d * 0.32} ${-r * 1.45} ${d * 0.84} ${-r * 0.28} Q${d * 0.42} ${r * 0.56} 2 ${r * 0.6}Z`,
      fiber: `M3 0 Q${d * 0.37} ${-r * 0.72} ${d * 0.72} ${-r * 0.26} M4 ${r * 0.3} Q${d * 0.5} ${-r * 0.32} ${d * 0.72} ${-r * 0.26}`,
    }
  }),
)
const active = computed(
  () =>
    ({
      Pecho: [0, 3],
      Espalda: [0, 3],
      Hombros: [3],
      Core: [0],
      Cuádriceps: [1],
      'Cadena posterior': [0, 1],
      Tríceps: [3],
      Bíceps: [3],
    })[props.exercise.primary_muscle] || [0],
)
const glow = computed(() =>
  phase.value === 'EXCÉNTRICA' ? 0.34 : phase.value === 'ISOMÉTRICA' ? 0.72 : 1,
)
const foot = computed(() => {
  return k.value === 'pistol'
    ? [
        [4, p.value[4].x + 38, p.value[4].y],
        [5, p.value[4].x + 74, p.value[4].y],
      ]
    : k.value === 'split_squat'
      ? [
          [4, 153, 127],
          [5, 178, 97],
        ]
      : null
})
let frame,
  last = 0
function tick(now) {
  if (last && play.value)
    time.value =
      (time.value + (Math.min(now - last, 75) * speed.value) / 3600) % 1
  last = now
  frame = requestAnimationFrame(tick)
}
onMounted(() => {
  frame = requestAnimationFrame(tick)
})
onUnmounted(() => cancelAnimationFrame(frame))
</script>
<template>
  <div class="bio">
    <svg
      :viewBox="k === 'muscle_up' ? '0 -48 238 234' : '0 -10 238 171'"
      role="img"
      :aria-label="'Movimiento de ' + exercise.name"
    >
      <defs>
        <pattern
          :id="grid"
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M10 0H0V10"
            fill="none"
            stroke="#1E1E24"
            stroke-width=".65"
          />
        </pattern>
      </defs>
      <rect
        x="-300"
        y="-100"
        width="850"
        height="450"
        :fill="'url(#' + grid + ')'"
      />
      <g stroke="#495058" stroke-width="2.5" fill="none">
        <path d="M30 149H207" />
        <path
          v-if="['bench_press', 'extension', 'dragon'].includes(k)"
          d="M54 109H161M65 109V147M154 109V147"
        />
        <path
          v-if="
            [
              'muscle_up',
              'pull_up',
              'archer',
              'front_lever',
              'back_lever',
            ].includes(k)
          "
          :d="'M40 148V' + p[3].y + 'H181'"
        />
        <path
          v-if="['core_hold', 'dips', 'planche'].includes(k)"
          :d="'M70 148V' + p[3].y + 'H145V148'"
        />
      </g>
      <g stroke-linecap="round">
        <g v-for="(limb, i) in limbs" :key="i" :transform="limb.transform">
          <path
            :d="limb.outline"
            fill="#303538"
            stroke="#9ba1a3"
            stroke-width="1"
          />
          <path
            :d="limb.muscle"
            :fill="active.includes(i) ? accent : '#62696c'"
            :opacity="active.includes(i) ? glow : 0.7"
            :style="
              active.includes(i)
                ? {
                    filter:
                      'drop-shadow(0 0 ' + glow * 2 + 'px ' + accent + ')',
                  }
                : {}
            "
          />
          <path
            :d="limb.fiber"
            stroke="#1a1d1f"
            stroke-width=".8"
            fill="none"
          />
        </g>
        <path
          v-if="foot"
          :d="
            'M' +
            p[4].x +
            ' ' +
            p[4].y +
            'L' +
            foot[0][1] +
            ' ' +
            foot[0][2] +
            'L' +
            foot[1][1] +
            ' ' +
            foot[1][2]
          "
          stroke="#9ba3a7"
          stroke-width="7"
          fill="none"
        />
        <path
          :d="'M' + p[0].x + ' ' + p[0].y + 'L' + p[1].x + ' ' + p[1].y"
          stroke="#92999b"
          stroke-width="8"
        />
        <ellipse
          :cx="p[0].x"
          :cy="p[0].y"
          rx="8.2"
          ry="10"
          fill="#3c4245"
          stroke="#a2abae"
        />
        <circle
          v-for="(point, i) in p.slice(1)"
          :key="i"
          :cx="point.x"
          :cy="point.y"
          r="2.3"
          fill="#c7cbd1"
          stroke="#26262a"
        />
        <g
          v-if="
            [
              'bench_press',
              'squat',
              'ohp',
              'deadlift',
              'curl',
              'row',
              'extension',
            ].includes(k)
          "
          :transform="'translate(' + loadPoint.x + ' ' + loadPoint.y + ')'"
        >
          <path d="M-15 2L15 -2" stroke="#acb1b4" stroke-width="3" />
          <ellipse
            cx="8"
            cy="-1"
            rx="4"
            ry="10"
            fill="#343438"
            stroke="#8d9295"
          />
        </g>
      </g>
    </svg>
    <div class="bio-controls">
      <button
        class="icon-btn"
        :aria-label="play ? 'Pausar' : 'Reproducir'"
        @click="play = !play"
      >
        <component :is="play ? Pause : Play" :size="16" />
      </button>
      <button class="soft" @click="speed = speed === 1 ? 0.5 : 1">
        <Gauge :size="15" />
        {{ speed.toFixed(1) }}×
      </button>
      <small :style="{ color: accent }">{{ phase }}</small>
    </div>
  </div>
</template>
