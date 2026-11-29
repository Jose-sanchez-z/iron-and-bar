<script setup>
import { computed, ref } from 'vue'
import {
  Layers3,
  Dumbbell,
  PersonStanding,
  SearchX,
  LayoutGrid,
  List,
} from 'lucide-vue-next'
import { useExerciseStore } from '../stores/useExerciseStore'
import { useWorkoutStore } from '../stores/useWorkoutStore'
import ExerciseCard from '../components/exercises/ExerciseCard.vue'
import ExerciseDetailModal from '../components/exercises/ExerciseDetailModal.vue'
import FilterBar from '../components/exercises/FilterBar.vue'
const library = useExerciseStore(),
  work = useWorkoutStore(),
  discipline = ref('Todos'),
  muscle = ref(''),
  difficulty = ref(''),
  query = ref(''),
  detail = ref(),
  list = ref(false)
const norm = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
const muscles = computed(() =>
  [...new Set(library.exercises.map((e) => e.primary_muscle))].sort(),
)
const filtered = computed(() =>
  library.exercises.filter(
    (e) =>
      (discipline.value === 'Todos' ||
        e.discipline === discipline.value.toUpperCase()) &&
      (!muscle.value || e.primary_muscle === muscle.value) &&
      (!difficulty.value || e.difficulty === difficulty.value) &&
      norm(e.name + ' ' + e.equipment + ' ' + e.primary_muscle).includes(
        norm(query.value.trim()),
      ),
  ),
)
function reset() {
  discipline.value = 'Todos'
  muscle.value = ''
  difficulty.value = ''
  query.value = ''
}
</script>
<template>
  <section class="hero">
    <div class="hero-content">
      <div class="eyebrow">
        <span class="line" />
        ATLAS DE ENTRENAMIENTO
      </div>
      <h1>
        Catálogo de
        <em>ejercicios</em>
      </h1>
      <p>
        Explora la técnica, la biomecánica y la ejecución
        <br class="desktop-break" />
        de cada movimiento.
      </p>
      <div class="hero-stats">
        <span>
          <Layers3 />
          <b>{{ library.exercises.length }}</b>
          ejercicios
        </span>
        <i />
        <span>
          <Dumbbell />
          <b>10</b>
          gym
        </span>
        <i />
        <span>
          <PersonStanding />
          <b>10</b>
          calistenia
        </span>
      </div>
    </div>
  </section>
  <section class="library">
    <div class="section-head">
      <div class="heading-group">
        <span class="heading-mark"></span>
        <h2>Biblioteca de ejercicios</h2>
        <span class="count">{{ filtered.length }}</span>
      </div>
      <div class="view-toggle">
        <button
          :class="{ on: !list }"
          aria-label="Vista de cuadrícula"
          :aria-pressed="!list"
          @click="list = false"
        >
          <LayoutGrid :size="16" />
        </button>
        <button
          :class="{ on: list }"
          aria-label="Vista de lista"
          :aria-pressed="list"
          @click="list = true"
        >
          <List :size="17" />
        </button>
      </div>
    </div>
    <FilterBar
      v-model:discipline="discipline"
      v-model:muscle="muscle"
      v-model:difficulty="difficulty"
      v-model:query="query"
      :muscles="muscles"
    />
    <div v-if="filtered.length" class="cards" :class="{ list }">
      <ExerciseCard
        v-for="e in filtered"
        :key="e.id"
        :exercise="e"
        @detail="detail = e"
        @add="work.add(e)"
      />
    </div>
    <div v-else class="empty">
      <SearchX />
      <h3>Sin coincidencias</h3>
      <button class="soft" @click="reset">Limpiar filtros</button>
    </div>
  </section>
  <ExerciseDetailModal
    v-if="detail"
    :exercise="detail"
    @close="detail = null"
  />
</template>
