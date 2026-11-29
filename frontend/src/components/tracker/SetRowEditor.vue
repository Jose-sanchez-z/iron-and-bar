<script setup>
import { Check } from 'lucide-vue-next'
import { computed } from 'vue'
import { useWorkoutStore } from '../../stores/useWorkoutStore'
const props = defineProps({ set: Object, item: Object, index: Number }),
  work = useWorkoutStore()
const valid = computed(
  () =>
    Number.isFinite(props.set.weight) &&
    props.set.weight >= 0 &&
    Number.isInteger(props.set.reps) &&
    props.set.reps > 0,
)
function edit(k, event) {
  const value = event.target.valueAsNumber
  props.set[k] = Number.isFinite(value) ? value : ''
  work.save()
}
</script>
<template>
  <div class="set-row" :class="{ done: set.done }">
    <b>{{ String(index + 1).padStart(2, '0') }}</b>
    <input
      type="number"
      step="0.25"
      min="0"
      inputmode="decimal"
      :aria-label="'Peso serie ' + (index + 1)"
      :disabled="set.done"
      :value="set.weight"
      @input="edit('weight', $event)"
    />
    <input
      type="number"
      step="1"
      min="1"
      inputmode="numeric"
      :aria-label="
        (item.unit === 's' ? 'Segundos' : 'Repeticiones') +
        ' serie ' +
        (index + 1)
      "
      :disabled="set.done"
      :value="set.reps"
      @input="edit('reps', $event)"
    />
    <button
      class="set-check"
      role="checkbox"
      :aria-checked="set.done"
      :aria-label="'Serie ' + (index + 1) + ' completada'"
      :disabled="!valid"
      @click="work.toggle(item, set)"
    >
      <Check v-if="set.done" :size="17" />
    </button>
  </div>
</template>
