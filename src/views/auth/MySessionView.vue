<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ApiError, logout } from '@/lib/api'
import { session, setIdentity } from '@/stores/session'
import { clearAccount } from '@/stores/account'
import { clearEnrolledStudents } from '@/stores/students'

const router = useRouter()
const error = ref('')

async function leave() {
  error.value = ''
  try {
    await logout()
    setIdentity(null)
    clearAccount()
    clearEnrolledStudents()
    router.push('/login')
  } catch (cause) {
    error.value = cause instanceof ApiError ? cause.message : 'No se pudo cerrar la sesión.'
  }
}
</script>

<template>
  <main class="mx-auto max-w-xl p-8">
    <h1 class="text-2xl font-semibold">Sesión iniciada</h1>
    <p class="mt-3">Persona: {{ session.identity?.persona_id }}</p>
    <p class="mt-1">Tipos: {{ session.identity?.tipos.join(', ') || 'Sin clasificar' }}</p>
    <p class="mt-1">Perfiles: {{ session.identity?.perfiles.join(', ') || 'Sin perfil' }}</p>
    <p class="mt-5 text-sm">Tu sesión está activa. Las pantallas académicas se habilitarán cuando se integre la información del estudiante.</p>
    <p v-if="error" role="alert" class="mt-3 text-error">{{ error }}</p>
    <button type="button" class="mt-5 rounded-full bg-primary px-5 py-2 text-white" @click="leave">Cerrar sesión</button>
  </main>
</template>
