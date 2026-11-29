<script setup>
import {
  Crosshair,
  Plus,
  ScanLine,
  Dumbbell,
  PersonStanding,
  ChartNoAxesColumnIncreasing,
} from 'lucide-vue-next'
defineProps({ exercise: Object })
const emit = defineEmits(['detail', 'add'])
</script>
<template>
  <article
    class="exercise-card"
    :class="{ gym: exercise.discipline === 'GYM' }"
  >
    <button
      class="exercise-art"
      @click="emit('detail')"
      :aria-label="'Ficha técnica de ' + exercise.name"
    >
      <img
        class="anatomy"
        :src="'./movements/' + exercise.id + '.webp'"
        alt=""
      />
      <span class="tag">
        <component
          :is="exercise.discipline === 'GYM' ? Dumbbell : PersonStanding"
          :size="12"
        />
        {{ exercise.discipline }}
      </span>
      <span class="scan"><ScanLine :size="15" /></span>
      <i class="art-corner bl" />
      <i class="art-corner br" />
    </button>
    <div class="card-body">
      <button class="card-title" @click="emit('detail')">
        {{ exercise.name }}
      </button>
      <div class="card-meta">
        <span>
          <Crosshair :size="14" />
          {{ exercise.primary_muscle }}
        </span>
        <i />
        <span>
          <ChartNoAxesColumnIncreasing :size="14" />
          {{ exercise.difficulty }}
        </span>
      </div>
      <button class="add-btn" @click="emit('add')">
        <Plus :size="16" />
        Añadir a mi rutina
      </button>
    </div>
  </article>
</template>
