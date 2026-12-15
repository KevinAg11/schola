<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ApiError, getIdentity, loginAdmin, logout, prepareSession, requestCode, verifyCode } from '@/lib/api'
import { documentTypes } from '@/lib/documents'
import { homeFor, setIdentity } from '@/stores/session'
import { useDemoStore } from '@/stores/demo'
import { branding, resolveLogoSrc } from '@/lib/branding'
import AppIcon from '@/components/ui/AppIcon.vue'

const router = useRouter()
const { showToast } = useDemoStore()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const loginMode = ref<'code' | 'admin'>('code')
const documentType = ref<number | null>(null)
const documentNumber = ref('')
const challengeId = ref('')
const code = ref('')
const errorMessage = ref('')
const infoMessage = ref('')

function errorText(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 419) return 'La sesión expiró. Recarga la página e inténtalo de nuevo.'
    if (error.status === 429) return 'Demasiados intentos. Espera antes de volver a intentar.'
    if (error.status === 503) return 'El servicio de correo no está disponible.'
    if (error.status === 422) {
      const details = Object.values(error.errors ?? {}).flat()
      return details.length ? details.join(' ') : error.message
    }
    return error.message
  }
  return 'No fue posible completar la solicitud.'
}

async function submitAdmin() {
  loading.value = true
  errorMessage.value = ''
  try {
    await prepareSession()
    await loginAdmin(email.value.trim(), password.value)
    const identity = await getIdentity()
    if (!identity.perfiles.includes('Administrador')) {
      await logout()
      setIdentity(null)
      errorMessage.value = 'Esta cuenta no tiene acceso administrativo.'
      return
    }
    setIdentity(identity)
    router.push(homeFor(identity))
    showToast('Sesión iniciada', 'Acceso administrativo habilitado.', 'success')
  } catch (error) {
    errorMessage.value = errorText(error)
  } finally {
    loading.value = false
  }
}

async function submitRequestCode() {
  if (documentType.value === null || !documentNumber.value.trim()) {
    errorMessage.value = 'Selecciona el tipo e ingresa el número de documento.'
    return
  }
  loading.value = true
  errorMessage.value = ''
  try {
    await prepareSession()
    const response = await requestCode(documentType.value, documentNumber.value.trim())
    challengeId.value = response.challenge_id
    infoMessage.value = 'Si hay una cuenta asociada, recibirás un código por correo. Revisa también la carpeta de spam.'
  } catch (error) {
    errorMessage.value = errorText(error)
  } finally {
    loading.value = false
  }
}

async function submitCode() {
  if (!/^\d{6}$/.test(code.value)) {
    errorMessage.value = 'El código debe tener seis dígitos.'
    return
  }
  loading.value = true
  errorMessage.value = ''
  try {
    const identity = await verifyCode(challengeId.value, code.value)
    setIdentity(identity)
    code.value = ''
    router.push(homeFor(identity))
  } catch (error) {
    errorMessage.value = errorText(error)
  } finally {
    loading.value = false
  }
}

function backToDocument() {
  challengeId.value = ''
  code.value = ''
  errorMessage.value = ''
}

function switchMode(mode: 'code' | 'admin') {
  loginMode.value = mode
  errorMessage.value = ''
}
</script>

<template>
  <div class="min-h-screen bg-background lg:grid lg:grid-cols-[1.04fr_0.96fr]">
    <!-- Panel de marca -->
    <section class="gradient-primary hero-pattern relative hidden min-h-screen overflow-hidden p-10 text-white lg:flex lg:flex-col xl:p-14">
      <div class="pointer-events-none absolute -right-24 top-16 h-72 w-72 rounded-full border border-white/10" />
      <div class="pointer-events-none absolute -right-8 top-40 h-40 w-40 rounded-full border border-white/10" />
      <div class="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-white/[0.04]" />

      <div class="relative z-10 flex items-center gap-3">
        <div class="flex h-11 w-11 items-center justify-center overflow-hidden rounded-[14px] shadow-lg" :class="resolveLogoSrc(branding.logoUrl) ? 'bg-white' : 'bg-white text-primary'">
          <img v-if="resolveLogoSrc(branding.logoUrl)" :src="resolveLogoSrc(branding.logoUrl)!" alt="Logo institucional" class="h-full w-full object-contain p-1" />
          <AppIcon v-else name="school" :size="24" filled />
        </div>
        <div>
          <p class="font-display text-[28px] font-semibold leading-none">Schola-Web</p>
          <p class="mt-1 text-[10px] font-medium uppercase tracking-[0.16em] text-white/60">Sistema escolar</p>
        </div>
      </div>

      <div class="relative z-10 my-auto max-w-[520px] py-16">
        <span class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-white/85">
          <span class="h-1.5 w-1.5 rounded-full bg-[#4edea3]" />
          Hecho para comunidades educativas
        </span>
        <h1 class="mt-6 font-display text-[46px] font-semibold leading-[1.05] tracking-[-0.02em] xl:text-[56px]">
          Todo tu colegio,<br />
          <span class="text-[#b8c4ff]">en un solo lugar.</span>
        </h1>
        <p class="mt-5 max-w-md text-[14.5px] leading-7 text-white/70">
          Una experiencia clara para la rectoría, los docentes y las familias. Información académica, administrativa y de comunicación, siempre a la mano.
        </p>

        <ul class="mt-9 max-w-md space-y-3">
          <li class="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#6ffbbe]">
              <AppIcon name="verified_user" :size="18" />
            </span>
            <div>
              <p class="text-[12px] font-semibold text-white">Acceso sin contraseña</p>
              <p class="text-[10.5px] leading-4 text-white/60">Recibe un código de un solo uso en tu correo.</p>
            </div>
          </li>
          <li class="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#b8c4ff]">
              <AppIcon name="family_restroom" :size="18" />
            </span>
            <div>
              <p class="text-[12px] font-semibold text-white">Un acceso para cada familia</p>
              <p class="text-[10.5px] leading-4 text-white/60">Estudiantes y acudientes ingresan con su documento.</p>
            </div>
          </li>
          <li class="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#ffd7a0]">
              <AppIcon name="admin_panel_settings" :size="18" />
            </span>
            <div>
              <p class="text-[12px] font-semibold text-white">Administración protegida</p>
              <p class="text-[10.5px] leading-4 text-white/60">La inscripción y la gestión requieren una cuenta administrativa.</p>
            </div>
          </li>
        </ul>
      </div>
    </section>

    <!-- Formulario -->
    <section class="relative flex min-h-screen flex-col bg-white">
      <div class="flex items-center justify-between border-b border-outline-variant/40 px-5 py-4 lg:hidden">
        <div class="flex items-center gap-2.5">
          <div class="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl" :class="resolveLogoSrc(branding.logoUrl) ? 'bg-white border border-outline-variant/40' : 'gradient-primary text-white'">
            <img v-if="resolveLogoSrc(branding.logoUrl)" :src="resolveLogoSrc(branding.logoUrl)!" alt="Logo institucional" class="h-full w-full object-contain p-1" />
            <AppIcon v-else name="school" :size="20" filled />
          </div>
          <span class="font-display text-xl font-semibold text-on-surface">Schola-Web</span>
        </div>
        <span class="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-success">
          <AppIcon name="lock" :size="11" /> Seguro
        </span>
      </div>

      <div class="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
        <div class="w-full max-w-[420px] animate-fade-up">
          <div class="mb-8">
            <div class="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary lg:hidden">
              <AppIcon name="waving_hand" :size="24" />
            </div>
            <p class="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">Bienvenido de nuevo</p>
            <h2 class="mt-2 text-[30px] font-semibold leading-tight tracking-[-0.035em] text-on-surface">Ingresa a Schola-Web</h2>
            <p class="mt-2 text-sm leading-6 text-on-surface-variant">
              Accede con un código enviado a tu correo. La contraseña es solo para la administración.
            </p>
          </div>

          <div class="mb-5 flex gap-2">
            <button
              type="button"
              class="rounded-full px-4 py-2 text-xs font-semibold transition"
              :class="loginMode === 'code' ? 'bg-primary text-white' : 'bg-surface-low text-on-surface-variant'"
              @click="switchMode('code')"
            >
              Código por correo
            </button>
            <button
              type="button"
              class="rounded-full px-4 py-2 text-xs font-semibold transition"
              :class="loginMode === 'admin' ? 'bg-primary text-white' : 'bg-surface-low text-on-surface-variant'"
              @click="switchMode('admin')"
            >
              Administrador
            </button>
          </div>

          <p v-if="errorMessage" role="alert" class="mb-4 rounded-xl bg-error-soft p-3 text-xs text-error">{{ errorMessage }}</p>

          <form v-if="loginMode === 'code'" class="space-y-4" @submit.prevent="challengeId ? submitCode() : submitRequestCode()">
            <template v-if="!challengeId">
              <div>
                <label for="document-type" class="label">Tipo de documento</label>
                <select id="document-type" v-model.number="documentType" required class="input">
                  <option :value="null" disabled>Selecciona tu tipo de documento</option>
                  <option v-for="type in documentTypes" :key="type.code" :value="type.code">
                    {{ type.label }} ({{ type.short }})
                  </option>
                </select>
              </div>
              <div>
                <label for="document-number" class="label">Número de documento</label>
                <input
                  id="document-number"
                  v-model="documentNumber"
                  required
                  maxlength="30"
                  class="input"
                  autocomplete="username"
                />
              </div>
              <p class="flex items-start gap-2 rounded-xl bg-surface-low/70 p-3 text-[10.5px] leading-4 text-on-surface-variant">
                <AppIcon name="info" :size="15" class="mt-0.5 shrink-0 text-primary" />
                Estudiantes y acudientes usan el mismo formulario. El código se envía al correo del acudiente principal.
              </p>
            </template>
            <div v-else>
              <p role="status" class="mb-3 rounded-xl bg-info-soft p-3 text-xs">{{ infoMessage }}</p>
              <label for="access-code" class="label">Código de seis dígitos</label>
              <input
                id="access-code"
                v-model="code"
                required
                maxlength="6"
                inputmode="numeric"
                autocomplete="one-time-code"
                class="input tracking-[0.4em]"
              />
              <button type="button" class="mt-2 text-xs text-primary underline" @click="backToDocument">
                Volver al documento
              </button>
            </div>
            <button
              type="submit"
              class="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-white shadow-sm transition hover:bg-primary-container focus-visible:ring-4 focus-visible:ring-primary/20 disabled:opacity-60"
              :disabled="loading"
            >
              <span v-if="loading" class="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white"></span>
              {{ challengeId ? 'Verificar código' : 'Solicitar código' }}
            </button>
          </form>

          <form v-else class="space-y-4" @submit.prevent="submitAdmin">
            <div>
              <label for="email" class="label">Correo institucional</label>
              <div class="relative">
                <AppIcon name="mail" :size="18" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
                <input
                  id="email"
                  v-model="email"
                  type="email"
                  class="input h-11 pl-10"
                  placeholder="nombre@colegio.edu.co"
                  autocomplete="email"
                  required
                />
              </div>
            </div>

            <div>
              <div class="mb-1.5 flex items-center justify-between">
                <label for="password" class="label !mb-0">Contraseña</label>
              </div>
              <div class="relative">
                <AppIcon name="lock" :size="18" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
                <input
                  id="password"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  class="input h-11 px-10"
                  placeholder="Ingresa tu contraseña"
                  autocomplete="current-password"
                  required
                />
                <button
                  type="button"
                  class="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-outline transition hover:bg-surface-low hover:text-on-surface"
                  :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                  @click="showPassword = !showPassword"
                >
                  <AppIcon :name="showPassword ? 'visibility_off' : 'visibility'" :size="18" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              class="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-white shadow-sm transition hover:bg-primary-container focus-visible:ring-4 focus-visible:ring-primary/20 disabled:opacity-60"
              :disabled="loading"
            >
              <span v-if="loading" class="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white"></span>
              <AppIcon v-else name="login" :size="18" />
              Ingresar como administrador
            </button>
          </form>

          <p class="mt-8 text-center text-[10.5px] text-outline">© 2026 Schola-Web-Web · Sistema escolar</p>
        </div>
      </div>
    </section>
  </div>
</template>
