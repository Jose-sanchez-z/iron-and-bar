<script setup>
import { Plus } from 'lucide-vue-next'
import Modal from '../Modal.vue'
import BiomechanicalCanvas from '../biomechanics/BiomechanicalCanvas.vue'
import { useWorkoutStore } from '../../stores/useWorkoutStore'
const props = defineProps({ exercise: Object })
const emit = defineEmits(['close']),
  work = useWorkoutStore()
function add() {
  work.add(props.exercise)
  emit('close')
}
</script>
<template>
  <Modal :title="exercise.name" @close="emit('close')">
    <div class="modal-content">
      <BiomechanicalCanvas :exercise="exercise" />
      <div class="info-pills">
        <span>{{ exercise.primary_muscle }}</span>
        <span>{{ exercise.equipment }}</span>
        <span>Tempo · {{ exercise.tempo }}</span>
      </div>
      <h3>Ejecución</h3>
      <ol class="steps">
        <li v-for="s in exercise.execution_steps" :key="s">{{ s }}</li>
      </ol>
      <h3>Errores frecuentes</h3>
      <ul class="mistakes">
        <li v-for="s in exercise.common_mistakes" :key="s">{{ s }}</li>
      </ul>
      <div class="tip">
        <b>Consejo técnico</b>
        <p>{{ exercise.pro_tip }}</p>
      </div>
      <button class="primary" @click="add">
        <Plus :size="16" />
        Añadir a mi rutina
      </button>
    </div>
  </Modal>
</template>
