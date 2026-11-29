<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Dumbbell, LogIn, LogOut } from 'lucide-vue-next'
import { useAuthStore } from '../stores/useAuthStore'
import { useWorkoutStore } from '../stores/useWorkoutStore'
const auth = useAuthStore(),
  work = useWorkoutStore(),
  router = useRouter(),
  register = ref(false),
  email = ref(''),
  password = ref(''),
  username = ref(''),
  busy = ref(false),
  error = ref('')
async function submit(path) {
  busy.value = true
  error.value = ''
  try {
    await auth.login(path, {
      email: email.value,
      password: password.value,
      username: username.value,
    })
    work.sync()
    router.push('/')
  } catch (e) {
    error.value = e.status
      ? e.message
      : 'Sin conexión. Puedes continuar con el acceso demo.'
  } finally {
    busy.value = false
  }
}
function logout() {
  auth.set(null)
  router.push('/')
}
function toggleForm() {
  register.value = !register.value
  error.value = ''
}
</script>
<template>
  <div class="auth-wrap">
    <section class="panel auth-panel">
      <span class="brand-icon"><Dumbbell /></span>
      <template v-if="auth.user">
        <h1>Mi cuenta</h1>
        <p>{{ auth.user.username }} · {{ auth.user.email }}</p>
        <button class="soft" @click="logout">
          <LogOut :size="16" />
          Cerrar sesión
        </button>
      </template>
      <template v-else>
        <h1>{{ register ? 'Crear cuenta' : 'Iniciar sesión' }}</h1>
        <form
          class="form"
          @submit.prevent="submit(register ? 'register' : 'login')"
        >
          <label v-if="register">
            Nombre
            <input
              required
              maxlength="80"
              v-model="username"
              autocomplete="name"
            />
          </label>
          <label>
            Correo electrónico
            <input required type="email" v-model="email" autocomplete="email" />
          </label>
          <label>
            Contraseña
            <input
              required
              type="password"
              v-model="password"
              :minlength="register ? 8 : 1"
              :autocomplete="register ? 'new-password' : 'current-password'"
            />
          </label>
          <p v-if="error" class="error" role="alert">{{ error }}</p>
          <button :disabled="busy" class="primary">
            <LogIn :size="16" />
            {{ register ? 'Crear cuenta' : 'Entrar' }}
          </button>
        </form>
        <button class="soft" :disabled="busy" @click="submit('demo')">
          Entrar como Invitado / Demo
        </button>
        <button class="text-btn" @click="toggleForm">
          {{ register ? 'Ya tengo una cuenta' : 'Crear una cuenta' }}
        </button>
      </template>
    </section>
  </div>
</template>
