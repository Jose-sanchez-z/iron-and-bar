<script setup>
import { ref } from 'vue'
import HardcorePlanCard from '../components/plans/HardcorePlanCard.vue'
import PlanPreviewModal from '../components/plans/PlanPreviewModal.vue'
import { useExerciseStore } from '../stores/useExerciseStore'
const library = useExerciseStore(),
  current = ref(null)
</script>
<template>
  <div class="page-head">
    <div class="eyebrow">
      <span class="line" />
      PROGRAMACIÓN
    </div>
    <h1>
      Planes
      <em>extremos</em>
    </h1>
    <p>Elige un protocolo y carga un día de entrenamiento en tu rutina.</p>
  </div>
  <div class="plans-grid">
    <HardcorePlanCard
      v-for="p in library.plans"
      :key="p.id"
      :plan="p"
      @open="current = p"
    />
  </div>
  <PlanPreviewModal v-if="current" :plan="current" @close="current = null" />
</template>
