<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, Timer } from 'lucide-vue-next'
import Modal from '../Modal.vue'
import { useExerciseStore } from '../../stores/useExerciseStore'
import { useWorkoutStore } from '../../stores/useWorkoutStore'
const props = defineProps({ plan: Object }),
  emit = defineEmits(['close']),
  index = ref(0),
  library = useExerciseStore(),
  work = useWorkoutStore(),
  router = useRouter()
const day = computed(() => props.plan.days[index.value])
function load() {
  work.loadDay(day.value, library.exercises)
  emit('close')
  router.push('/rutina')
}
</script>
<template>
  <Modal :title="plan.title" @close="emit('close')">
    <div class="modal-content">
      <p>{{ plan.description }}</p>
      <div class="segments day-tabs">
        <button
          v-for="(d, i) in plan.days"
          :key="i"
          :class="{ selected: i === index }"
          @click="index = i"
        >
          Día {{ i + 1 }}
        </button>
      </div>
      <h3>{{ day.title }}</h3>
      <div v-for="e in day.exercises" :key="e.order_index" class="plan-row">
        <b>{{ library.exercises.find((x) => x.id === e.exercise_id)?.name }}</b>
        <span>
          {{ e.target_sets }} × {{ e.target_reps }} · RPE {{ e.rpe_target }} ·
          {{ e.rest_seconds }} s
        </span>
        <small>{{ e.intensity_technique }}</small>
      </div>
      <div class="tip">
        <b>
          <Timer :size="15" />
          Descanso
        </b>
        <p>{{ plan.rest_protocol }}</p>
      </div>
      <button class="primary" @click="load">
        <Plus :size="16" />
        Cargar día en mi rutina
      </button>
    </div>
  </Modal>
</template>
