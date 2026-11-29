<script setup>
import { ref } from 'vue'
import Modal from '../Modal.vue'
import { useWorkoutStore } from '../../stores/useWorkoutStore'
const name = ref(''),
  unit = ref('reps'),
  emit = defineEmits(['close']),
  work = useWorkoutStore()
function add() {
  if (!name.value.trim()) return
  work.add({
    name: name.value.trim(),
    unit: unit.value,
    slug: 'custom-' + name.value.trim().toLocaleLowerCase() + '-' + unit.value,
  })
  emit('close')
}
</script>
<template>
  <Modal title="Ejercicio personalizado" @close="emit('close')">
    <form class="form modal-content" @submit.prevent="add">
      <label>
        Nombre del ejercicio
        <input
          required
          maxlength="80"
          v-model="name"
          autofocus
          placeholder="Ej. Remo en anillas"
        />
      </label>
      <label>
        Medición
        <select v-model="unit">
          <option value="reps">Repeticiones</option>
          <option value="s">Segundos de isometría</option>
        </select>
      </label>
      <button class="primary">Añadir a mi rutina</button>
    </form>
  </Modal>
</template>
