<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { X } from 'lucide-vue-next'
defineProps({ title: String })
const emit = defineEmits(['close']),
  dialog = ref(null)
onMounted(() => {
  dialog.value.showModal()
  document.body.style.overflow = 'hidden'
})
onUnmounted(() => (document.body.style.overflow = ''))
</script>
<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      class="modal"
      :aria-label="title"
      @cancel.prevent="emit('close')"
      @click="
        (e) => {
          if (e.target === dialog) {
            const r = dialog.getBoundingClientRect()
            if (
              e.clientX < r.left ||
              e.clientX > r.right ||
              e.clientY < r.top ||
              e.clientY > r.bottom
            )
              emit('close')
          }
        }
      "
    >
      <header class="modal-header">
        <h2>{{ title }}</h2>
        <button class="icon-btn" aria-label="Cerrar" @click="emit('close')">
          <X :size="20" />
        </button>
      </header>
      <slot />
    </dialog>
  </Teleport>
</template>
