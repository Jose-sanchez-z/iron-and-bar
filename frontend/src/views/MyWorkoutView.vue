<script setup>
import { ref } from 'vue'
import {
  Plus,
  BookOpen,
  Check,
  ArrowUp,
  ArrowDown,
  Trash2,
  ClipboardList,
  Trophy,
} from 'lucide-vue-next'
import { useWorkoutStore } from '../stores/useWorkoutStore'
import { number } from '../services/api'
import SetRowEditor from '../components/tracker/SetRowEditor.vue'
import CustomExerciseModal from '../components/tracker/CustomExerciseModal.vue'
import Modal from '../components/Modal.vue'
const work = useWorkoutStore(),
  modal = ref(''),
  name = ref(''),
  summary = ref()
function create() {
  if (!name.value.trim()) return
  work.create(name.value)
  name.value = ''
  modal.value = ''
}
function finish() {
  summary.value = work.finish()
  modal.value = 'summary'
}
</script>
<template>
  <div class="page-head">
    <div class="eyebrow">
      <span class="line" />
      ENTRENAMIENTO EN VIVO
    </div>
    <h1>
      Mi
      <em>rutina</em>
    </h1>
    <p>Organiza tus movimientos y registra cada serie.</p>
  </div>
  <div class="work-tools">
    <label class="select-wrap">
      <select
        aria-label="Rutina activa"
        :value="work.activeId"
        @change="work.select($event.target.value)"
      >
        <option v-for="r in work.routines" :value="r.id" :key="r.id">
          {{ r.name }}
        </option>
      </select>
    </label>
    <button class="soft" @click="modal = 'new'">
      <Plus :size="16" />
      Nueva rutina
    </button>
  </div>
  <div class="kpis">
    <div>
      <small>Volumen total</small>
      <strong>
        {{ number(work.volume) }}
        <em>kg</em>
      </strong>
    </div>
    <div>
      <small>Series completadas</small>
      <strong>{{ work.completed }}</strong>
    </div>
    <div>
      <small>Ejercicios</small>
      <strong>{{ work.active?.items.length || 0 }}</strong>
    </div>
  </div>
  <div class="action-row">
    <RouterLink to="/" class="soft">
      <BookOpen :size="16" />
      Añadir del catálogo
    </RouterLink>
    <button class="soft" @click="modal = 'custom'">
      <Plus :size="16" />
      Ejercicio personalizado
    </button>
  </div>
  <div v-if="!work.active?.items.length" class="empty">
    <ClipboardList />
    <h3>Tu rutina está vacía</h3>
    <p>Añade tu primer ejercicio o carga un día desde los planes.</p>
    <RouterLink to="/planes" class="primary">Explorar planes</RouterLink>
  </div>
  <article
    v-for="(item, i) in work.active?.items"
    :key="item.id"
    class="panel workout-item"
  >
    <div class="section-head">
      <div>
        <h2>{{ item.name }}</h2>
        <p v-if="item.target">
          {{ item.target }} {{ item.unit === 's' ? '' : 'reps' }} · RPE
          {{ item.rpe }} · {{ item.technique }}
        </p>
      </div>
      <div class="actions">
        <button
          class="icon-btn"
          :disabled="!i"
          aria-label="Subir ejercicio"
          @click="work.move(i, -1)"
        >
          <ArrowUp :size="15" />
        </button>
        <button
          class="icon-btn"
          :disabled="i === work.active.items.length - 1"
          aria-label="Bajar ejercicio"
          @click="work.move(i, 1)"
        >
          <ArrowDown :size="15" />
        </button>
        <button
          class="icon-btn"
          aria-label="Eliminar ejercicio"
          @click="work.remove(i)"
        >
          <Trash2 :size="15" />
        </button>
      </div>
    </div>
    <p class="reference">
      <Trophy :size="14" />
      Récord anterior ·
      <span v-if="work.best(item.key)">
        {{ work.best(item.key).weight }} kg × {{ work.best(item.key).reps }}
        {{ item.unit }}
      </span>
      <span v-else>Sin registro</span>
    </p>
    <div class="set-row set-labels">
      <span>Serie</span>
      <span>Peso (kg)</span>
      <span>{{ item.unit === 's' ? 'Segundos' : 'Reps' }}</span>
      <Check :size="16" />
    </div>
    <SetRowEditor
      v-for="(s, j) in item.sets"
      :key="s.id"
      :index="j"
      :item="item"
      :set="s"
    />
    <button class="add-btn" @click="work.addSet(item)">
      <Plus :size="16" />
      Añadir serie
    </button>
  </article>
  <div class="finish-row">
    <span role="status">
      {{
        work.syncError ||
        (work.pending.length ? 'Sincronización pendiente' : 'Guardado')
      }}
    </span>
    <button class="primary" :disabled="!work.completed" @click="finish">
      <Check :size="17" />
      Finalizar entrenamiento
    </button>
  </div>
  <Modal v-if="modal === 'new'" title="Nueva rutina" @close="modal = ''">
    <form class="form modal-content" @submit.prevent="create">
      <label>
        Nombre de la rutina
        <input
          autofocus
          required
          maxlength="100"
          v-model="name"
          placeholder="Ej. Fuerza de los lunes"
        />
      </label>
      <button class="primary">Crear rutina</button>
    </form>
  </Modal>
  <CustomExerciseModal v-if="modal === 'custom'" @close="modal = ''" />
  <Modal
    v-if="modal === 'summary' && summary"
    title="Entrenamiento finalizado"
    @close="modal = ''"
  >
    <div class="modal-content">
      <p>
        {{ summary.name }} · {{ summary.logs.length }} series completadas ·
        {{ Math.floor(summary.duration_seconds / 60) }} min
        {{ summary.duration_seconds % 60 }} s
      </p>
      <h2>{{ number(summary.total_volume) }} kg de volumen</h2>
      <h3>Récords de la sesión</h3>
      <p>{{ summary.records.join(' · ') || 'Sin nuevos récords' }}</p>
      <RouterLink to="/progreso" class="primary">Ver mi progreso</RouterLink>
    </div>
  </Modal>
</template>
