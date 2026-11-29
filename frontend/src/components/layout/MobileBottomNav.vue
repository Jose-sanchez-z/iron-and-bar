<script setup>
import { links } from './navigation'
</script>
<template>
  <nav class="mobile-nav" aria-label="Navegación móvil">
    <RouterLink v-for="[path, title, icon] in links" :to="path" :key="path">
      <component :is="icon" :size="20" />
      {{ title }}
    </RouterLink>
  </nav>
</template>
