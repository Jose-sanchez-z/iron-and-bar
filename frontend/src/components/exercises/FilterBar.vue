<script setup>
import {
  LayoutGrid,
  Dumbbell,
  PersonStanding,
  ChevronDown,
  Search,
  X,
} from 'lucide-vue-next'
const discipline = defineModel('discipline'),
  muscle = defineModel('muscle'),
  difficulty = defineModel('difficulty'),
  query = defineModel('query')
defineProps({ muscles: Array })
const tabs = [
  ['Todos', LayoutGrid],
  ['Gym', Dumbbell],
  ['Calistenia', PersonStanding],
]
</script>
<template>
  <div class="filters">
    <div class="segments">
      <button
        v-for="[label, icon] in tabs"
        :key="label"
        :class="{ selected: discipline === label }"
        @click="discipline = label"
      >
        <component :is="icon" :size="15" />
        {{ label }}
      </button>
    </div>
    <div class="filter-right">
      <label class="search">
        <Search :size="16" />
        <input
          v-model="query"
          placeholder="Buscar ejercicio..."
          aria-label="Buscar ejercicio"
        />
        <button v-if="query" aria-label="Borrar búsqueda" @click="query = ''">
          <X :size="14" />
        </button>
      </label>
      <label class="select-wrap">
        <select aria-label="Grupo muscular" v-model="muscle">
          <option value="">Músculo</option>
          <option v-for="m in muscles" :key="m">{{ m }}</option>
        </select>
        <ChevronDown :size="14" />
      </label>
      <label class="select-wrap">
        <select aria-label="Dificultad" v-model="difficulty">
          <option value="">Dificultad</option>
          <option>Inicial</option>
          <option>Intermedio</option>
          <option>Avanzado</option>
        </select>
        <ChevronDown :size="14" />
      </label>
    </div>
  </div>
</template>
