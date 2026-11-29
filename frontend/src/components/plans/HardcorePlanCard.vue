<script setup>
import {
  Flame,
  ArrowUpRight,
  CalendarDays,
  Dumbbell,
  Orbit,
  Zap,
  Timer,
} from 'lucide-vue-next'
defineProps({ plan: Object })
defineEmits(['open'])
const icons = [Dumbbell, Orbit, Zap, Timer]
</script>
<template>
  <button
    class="plan-card panel"
    @click="$emit('open')"
    :class="'level-' + plan.intensity_level"
  >
    <div class="plan-icon">
      <component :is="icons[plan.id - 1]" :size="32" />
      <span class="plan-intensity">
        <Flame :size="13" />
        {{ plan.intensity_level }}
      </span>
    </div>
    <small>{{ plan.discipline_focus }} · {{ plan.subtitle }}</small>
    <h2>{{ plan.title }}</h2>
    <p>{{ plan.description }}</p>
    <div class="plan-foot">
      <span>
        <CalendarDays :size="15" />
        {{ plan.duration_weeks }} semanas · {{ plan.days_per_week }} días/sem.
      </span>
      <ArrowUpRight :size="20" />
    </div>
  </button>
</template>
