<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import type { Role } from '@/types'
import { useDemoStore } from '@/stores/demo'
import { institution } from '@/mocks/data'
import { roleHome } from '@/lib/format'
import { ApiError, getIdentity, loginAdmin, prepareSession, requestCode, verifyCode } from '@/lib/api'
import { setIdentity } from '@/stores/session'
import AppIcon from '@/components/ui/AppIcon.vue'
import Avatar from '@/components/ui/Avatar.vue'

const router = useRouter()
const { startSession, showToast } = useDemoStore()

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

const demoRoles: Array<{ id: Role; label: string; detail: string; icon: string }> = [
  { id: 'admin', label: 'Administrador', detail: 'Mariana Restrepo', icon: 'admin_panel_settings' },
  { id: 'teacher', label: 'Docente', detail: 'Carlos Mendoza', icon: 'co_present' },
  { id: 'portal', label: 'Acudiente', detail: 'Paula Rojas', icon: 'family_restroom' },
]

function errorText(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 419) return 'La sesión expiró. Recarga la página e inténtalo de nuevo.'
    if (error.status === 429) return 'Demasiados intentos. Espera antes de volver a intentar.'
    if (error.status === 503) return 'El servicio de correo no está disponible.'
    if (error.status === 422) return 'Revisa los datos ingresados o el código.'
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
    setIdentity(identity)
    router.push('/admin/estudiantes')
    showToast('Sesión iniciada', 'Acceso de administrador de pruebas.', 'success')
  } catch (error) {
    errorMessage.value = errorText(error)
  } finally {
    loading.value = false
  }
}

async function submitRequestCode() {
  if (!documentType.value || !documentNumber.value.trim()) {
    errorMessage.value = 'Ingresa el tipo y número de documento.'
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
    router.push(identity.perfiles.includes('Administrador') ? '/admin/estudiantes' : '/mi-sesion')
  } catch (error) {
    errorMessage.value = errorText(error)
  } finally {
    loading.value = false
  }
}

function enterAs(role: Role) {
  startSession(role)
  router.push(roleHome(role))
  showToast('Modo demostración', 'Estás explorando la maqueta con datos simulados.', 'info')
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
        <div class="flex h-11 w-11 items-center justify-center rounded-[14px] bg-white text-primary shadow-lg">
          <AppIcon name="school" :size="24" filled />
        </div>
        <div>
          <p class="font-display text-[28px] font-semibold leading-none">Schola</p>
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

        <div class="mt-8 flex flex-wrap gap-2">
          <span class="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-medium text-white/85 backdrop-blur">
            <AppIcon name="verified" :size="15" class="text-[#6ffbbe]" /> Información confiable
          </span>
          <span class="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-medium text-white/85 backdrop-blur">
            <AppIcon name="devices" :size="15" class="text-[#b8c4ff]" /> Desde cualquier dispositivo
          </span>
        </div>

        <div class="mt-10 grid max-w-md grid-cols-2 gap-3">
          <div class="glass-panel p-4">
            <div class="flex items-center justify-between">
              <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                <AppIcon name="groups" :size="17" />
              </div>
              <span class="inline-flex items-center gap-1 rounded-full bg-[#4edea3]/15 px-2 py-0.5 text-[9px] font-semibold text-[#6ffbbe]">
                <AppIcon name="trending_up" :size="11" /> 2.8%
              </span>
            </div>
            <p class="mt-3 text-[26px] font-bold leading-none">842</p>
            <p class="mt-1 text-[10.5px] text-white/60">Estudiantes activos</p>
          </div>
          <div class="glass-panel p-4">
            <div class="flex items-center justify-between">
              <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                <AppIcon name="fact_check" :size="17" />
              </div>
              <span class="inline-flex items-center gap-1 rounded-full bg-[#4edea3]/15 px-2 py-0.5 text-[9px] font-semibold text-[#6ffbbe]">
                <AppIcon name="trending_up" :size="11" /> 1.4%
              </span>
            </div>
            <p class="mt-3 text-[26px] font-bold leading-none">94.2%</p>
            <p class="mt-1 text-[10.5px] text-white/60">Asistencia hoy</p>
          </div>
        </div>
      </div>

      <div class="relative z-10 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-sm">
        <Avatar name="Mariana Restrepo" :size="38" ring />
        <div class="min-w-0 flex-1">
          <p class="text-[11.5px] leading-5 text-white/80">
            “Schola nos permite tomar decisiones con información clara y acompañar a cada familia.”
          </p>
          <p class="mt-1 text-[10px] font-semibold text-white">Mariana Restrepo <span class="font-normal text-white/50">· Rectora</span></p>
        </div>
        <AppIcon name="format_quote" :size="24" class="text-white/20" />
      </div>
    </section>

    <!-- Formulario -->
    <section class="relative flex min-h-screen flex-col bg-white">
      <div class="flex items-center justify-between border-b border-outline-variant/40 px-5 py-4 lg:hidden">
        <div class="flex items-center gap-2.5">
          <div class="gradient-primary flex h-9 w-9 items-center justify-center rounded-xl text-white">
            <AppIcon name="school" :size="20" filled />
          </div>
          <span class="font-display text-xl font-semibold text-on-surface">Schola</span>
        </div>
        <span class="rounded-full bg-primary-soft px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-primary">Demo</span>
      </div>

      <div class="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
        <div class="w-full max-w-[420px] animate-fade-up">
          <div class="mb-8">
            <div class="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary lg:hidden">
              <AppIcon name="waving_hand" :size="24" />
            </div>
            <p class="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">Bienvenido de nuevo</p>
            <h2 class="mt-2 text-[30px] font-semibold leading-tight tracking-[-0.035em] text-on-surface">Ingresa a Schola</h2>
            <p class="mt-2 text-sm leading-6 text-on-surface-variant">
              Accede con un código enviado a tu correo. La contraseña es solo para el administrador de pruebas.
            </p>
          </div>

          <div class="mb-5 flex gap-2">
            <button type="button" class="rounded-full px-4 py-2 text-xs font-semibold" :class="loginMode === 'code' ? 'bg-primary text-white' : 'bg-surface-low'" @click="loginMode = 'code'; errorMessage = ''">Código por correo</button>
            <button type="button" class="rounded-full px-4 py-2 text-xs font-semibold" :class="loginMode === 'admin' ? 'bg-primary text-white' : 'bg-surface-low'" @click="loginMode = 'admin'; errorMessage = ''">Administrador de pruebas</button>
          </div>
          <p v-if="errorMessage" role="alert" class="mb-4 rounded-xl bg-error-soft p-3 text-xs text-error">{{ errorMessage }}</p>
          <form v-if="loginMode === 'code'" class="space-y-4" @submit.prevent="challengeId ? submitCode() : submitRequestCode()">
            <template v-if="!challengeId">
              <div>
                <label for="document-type" class="label">Tipo de documento (código del catálogo)</label>
                <input id="document-type" v-model.number="documentType" type="number" min="1" step="1" required class="input" placeholder="Código del tipo de documento" />
              </div>
              <div>
                <label for="document-number" class="label">Número de documento</label>
                <input id="document-number" v-model="documentNumber" required maxlength="30" class="input" autocomplete="username" />
              </div>
            </template>
            <div v-else>
              <p role="status" class="mb-3 rounded-xl bg-info-soft p-3 text-xs">{{ infoMessage }}</p>
              <label for="access-code" class="label">Código de seis dígitos</label>
              <input id="access-code" v-model="code" required maxlength="6" inputmode="numeric" autocomplete="one-time-code" class="input" />
              <button type="button" class="mt-2 text-xs text-primary underline" @click="challengeId = ''; code = ''; errorMessage = ''">Volver al documento</button>
            </div>
            <button type="submit" class="flex h-11 w-full items-center justify-center rounded-full bg-primary text-sm font-semibold text-white disabled:opacity-60" :disabled="loading">
              {{ loading ? 'Procesando...' : challengeId ? 'Verificar código' : 'Solicitar código' }}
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
              <AppIcon v-if="loading" name="progress_activity" :size="18" class="animate-spin" />
              <AppIcon v-else name="login" :size="18" />
              {{ loading ? 'Ingresando...' : 'Ingresar como administrador' }}
            </button>
          </form>

          <div class="my-6 flex items-center gap-3">
            <div class="h-px flex-1 bg-outline-variant/60" />
            <span class="text-[10px] font-medium uppercase tracking-[0.08em] text-outline">o explora la maqueta como</span>
            <div class="h-px flex-1 bg-outline-variant/60" />
          </div>

          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="role in demoRoles"
              :key="role.id"
              type="button"
              class="group flex flex-col items-center gap-2 rounded-2xl border border-outline-variant/60 bg-white px-2 py-3.5 text-center transition hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary-soft/20 hover:shadow-card"
              @click="enterAs(role.id)"
            >
              <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-low text-on-surface-variant transition group-hover:bg-white group-hover:text-primary">
                <AppIcon :name="role.icon" :size="19" />
              </span>
              <span class="text-[10.5px] font-semibold leading-4 text-on-surface">{{ role.label }}</span>
              <span class="hidden text-[9px] leading-3 text-on-surface-variant sm:block">{{ role.detail }}</span>
            </button>
          </div>

          <div class="mt-7 flex items-start gap-2 rounded-xl bg-surface-low/70 p-3">
            <AppIcon name="info" :size="16" class="mt-0.5 text-primary" />
            <p class="text-[10.5px] leading-4 text-on-surface-variant">
              <span class="font-semibold text-on-surface">Maqueta visual.</span>
              No hay autenticación real ni conexión con bases de datos. El acceso demo te permite recorrer los tres perfiles.
            </p>
          </div>

          <p class="mt-6 text-center text-[10.5px] text-outline">
            © 2026 Schola · {{ institution.name }}
          </p>
        </div>
      </div>
    </section>
  </div>
</template>
