<script setup>
import { Dumbbell, UserRound, ChevronDown } from 'lucide-vue-next'
import { links } from './navigation'
import { useAuthStore } from '../../stores/useAuthStore'
const auth = useAuthStore()
</script>
<template>
  <header class="top">
    <div class="top-inside">
      <RouterLink to="/" class="brand" aria-label="Iron & Bar · Catálogo">
        <span class="brand-icon">
          <Dumbbell :size="24" :stroke-width="2.6" />
        </span>
        <b>
          IRON
          <em>&</em>
          BAR
        </b>
      </RouterLink>
      <nav class="desktop-nav" aria-label="Navegación principal">
        <RouterLink v-for="[path, title, icon] in links" :to="path" :key="path">
          <component :is="icon" :size="16" />
          {{ title }}
        </RouterLink>
      </nav>
      <RouterLink to="/acceso" class="account">
        <span class="avatar"><UserRound :size="16" /></span>
        <span>{{ auth.user?.username || 'Invitado' }}</span>
        <ChevronDown :size="14" />
      </RouterLink>
    </div>
  </header>
</template>
