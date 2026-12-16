<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue'
import { useDemoStore } from '@/stores/demo'
import { deleteInstitutionLogo, getVisualSettings, updateVisualSettings, uploadInstitutionLogo } from '@/lib/api'
import {
  DEFAULT_THEME,
  THEME_GROUPS,
  applyTheme,
  cacheTheme,
  normalizeHex,
  readCachedTheme,
  sanitizeTheme,
  type ThemeSettings,
} from '@/lib/theme'
import { branding, resolveLogoSrc, setLogoUrl } from '@/lib/branding'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { showToast } = useDemoStore()

const tabs = [
  { id: 'institucion', label: 'Institución', icon: 'domain' },
  { id: 'academico', label: 'Académico', icon: 'school' },
  { id: 'apariencia', label: 'Apariencia', icon: 'palette' },
  { id: 'usuarios', label: 'Usuarios y roles', icon: 'manage_accounts' },
  { id: 'notificaciones', label: 'Notificaciones', icon: 'notifications' },
  { id: 'seguridad', label: 'Seguridad', icon: 'shield' },
] as const

const tab = ref<(typeof tabs)[number]['id']>('institucion')
const saving = ref(false)
const themeSaving = ref(false)
const themeLoading = ref(false)
const themeLoaded = ref(false)
const themeCanEdit = ref(true)
const logoSaving = ref(false)
const logoInput = ref<HTMLInputElement | null>(null)

const cachedTheme = readCachedTheme()
const visual = reactive<ThemeSettings>(cachedTheme ? { ...cachedTheme } : { ...DEFAULT_THEME })
const originalVisual = reactive<ThemeSettings>(cachedTheme ? { ...cachedTheme } : { ...DEFAULT_THEME })
const originalInstitutionName = ref('')

const hasEyeDropper = typeof window !== 'undefined' && 'EyeDropper' in window
const logoSrc = () => resolveLogoSrc(branding.logoUrl)

function applyVisualPreview() {
  applyTheme(sanitizeTheme(visual))
}

function normalizeGroup(key: keyof ThemeSettings) {
  const n = normalizeHex(visual[key])
  if (n) visual[key] = n
}

async function loadVisualSettings(options: { background?: boolean } = {}) {
  const showSkeleton = !options.background && !themeLoaded.value && !cachedTheme
  if (showSkeleton) themeLoading.value = true
  try {
    const res = await getVisualSettings()
    const theme = sanitizeTheme(res.theme)
    Object.assign(visual, theme)
    Object.assign(originalVisual, theme)
    themeCanEdit.value = res.can_edit
    applyTheme(theme)
    cacheTheme(theme)
    if (res.logo_url !== undefined) setLogoUrl(res.logo_url ?? null)
    if (res.institution_name !== undefined) {
      settings.institution.name = res.institution_name ?? ''
      originalInstitutionName.value = res.institution_name ?? ''
    }
  } catch {
    // mantener valores por defecto/cache
  } finally {
    themeLoading.value = false
    themeLoaded.value = true
  }
}

onMounted(() => {
  // Render inmediato con caché (si existe) y refrescar en segundo plano.
  void loadVisualSettings({ background: Boolean(cachedTheme) })
})

function triggerLogoUpload() {
  logoInput.value?.click()
}

async function onLogoSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  logoSaving.value = true
  try {
    const res = await uploadInstitutionLogo(file)
    setLogoUrl(res.logo_url ?? '/configuracionlogo')
    showToast('Logo actualizado', 'El logo de la institución se guardó correctamente.', 'success')
  } catch {
    showToast('No se pudo subir el logo', 'Verifica el archivo (PNG, JPG, WEBP o SVG, máx. 2 MB) e inténtalo de nuevo.', 'error')
  } finally {
    logoSaving.value = false
    input.value = ''
  }
}

async function removeLogo() {
  if (!branding.logoUrl) return
  logoSaving.value = true
  try {
    await deleteInstitutionLogo()
    setLogoUrl(null)
    showToast('Logo eliminado', 'Se quitó el logo de la institución.', 'success')
  } catch {
    showToast('No se pudo eliminar', 'Inténtalo de nuevo.', 'error')
  } finally {
    logoSaving.value = false
  }
}

watch(tab, (value) => {
  if (value === 'apariencia' && !themeLoaded.value) void loadVisualSettings()
})

watch(visual, () => {
  if (tab.value === 'apariencia') applyVisualPreview()
}, { deep: true })

async function pickColor(key: keyof ThemeSettings) {
  const EyeDropperCtor = (window as unknown as { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper
  if (!EyeDropperCtor) return
  try {
    const eye = new EyeDropperCtor()
    const result = await eye.open()
    const hex = normalizeHex(result.sRGBHex)
    if (hex) visual[key] = hex
  } catch {
    // cancelado por el usuario
  }
}

async function saveVisualSettings() {
  const theme = sanitizeTheme(visual)
  Object.assign(visual, theme)
  themeSaving.value = true
  try {
    const res = await updateVisualSettings({ ...theme })
    const saved = sanitizeTheme(res.theme)
    Object.assign(visual, saved)
    Object.assign(originalVisual, saved)
    applyTheme(saved)
    cacheTheme(saved)
    showToast('Apariencia guardada', 'Los colores de la institución se actualizaron para todo el sistema.', 'success')
  } catch {
    showToast('No se pudo guardar', 'Revisa tu conexión o permisos e inténtalo de nuevo.', 'error')
  } finally {
    themeSaving.value = false
  }
}

async function saveInstitutionSettings() {
  const name = settings.institution.name.trim()
  saving.value = true
  try {
    const res = await updateVisualSettings({ ...sanitizeTheme(visual), institution_name: name || null })
    const saved = sanitizeTheme(res.theme)
    Object.assign(visual, saved)
    Object.assign(originalVisual, saved)
    applyTheme(saved)
    cacheTheme(saved)
    if (res.institution_name !== undefined) {
      settings.institution.name = res.institution_name ?? ''
      originalInstitutionName.value = res.institution_name ?? ''
    } else {
      settings.institution.name = name
      originalInstitutionName.value = name
    }
    showToast('Institución guardada', 'El nombre de la institución se actualizó correctamente.', 'success')
  } catch {
    showToast('No se pudo guardar', 'Revisa tu conexión o permisos e inténtalo de nuevo.', 'error')
  } finally {
    saving.value = false
  }
}

function discardInstitutionChanges() {
  settings.institution.name = originalInstitutionName.value
}

function resetVisualToDefaults() {
  Object.assign(visual, { ...DEFAULT_THEME })
  applyVisualPreview()
}

function discardVisualChanges() {
  Object.assign(visual, { ...originalVisual })
  applyVisualPreview()
}

const currentYear = new Date().getFullYear()

const settings = reactive({
  institution: {
    name: '',
    shortName: '',
    nit: '',
    address: '',
    city: '',
    phone: '',
    email: '',
    motto: '',
    website: '',
  },
  academic: {
    year: currentYear,
    scaleMin: 1.0,
    scaleMax: 5.0,
    passingGrade: 3.5,
    periods: 4,
    maxStudents: 0,
    schedule: '',
    attendanceGoal: 0,
  },
  flags: {
    autoAttendance: false,
    gradeApproval: false,
    familyPortal: false,
    onlinePayments: false,
    reportCards: false,
    publicCalendar: false,
  },
  notifications: {
    email: false,
    push: false,
    attendance: false,
    finance: false,
    grades: false,
    weekly: false,
    messages: false,
    events: false,
  },
  security: {
    twoFactor: false,
    sessionTimeout: '',
    passwordPolicy: '',
    auditLog: false,
    loginAlerts: false,
  },
})

const notificationOptions = [
  { key: 'email', title: 'Correo electrónico', detail: 'Resumen diario y alertas importantes al correo institucional.', icon: 'mail' },
  { key: 'push', title: 'Notificaciones push', detail: 'Avisos inmediatos en el navegador y dispositivos móviles.', icon: 'notifications_active' },
  { key: 'attendance', title: 'Alertas de asistencia', detail: 'Avisar cuando un estudiante falte o acumule retardos.', icon: 'fact_check' },
  { key: 'finance', title: 'Pagos y cartera', detail: 'Notificar pagos recibidos y facturas próximas a vencer.', icon: 'payments' },
  { key: 'grades', title: 'Calificaciones', detail: 'Informar cuando se publiquen nuevas notas o boletines.', icon: 'grade' },
  { key: 'messages', title: 'Mensajes directos', detail: 'Avisar sobre nuevas conversaciones y respuestas.', icon: 'forum' },
  { key: 'events', title: 'Eventos y calendario', detail: 'Recordatorios de reuniones y actividades institucionales.', icon: 'event' },
  { key: 'weekly', title: 'Resumen semanal', detail: 'Informe consolidado cada viernes a las 5:00 p. m.', icon: 'summarize' },
] as const

const roleFlags = [
  { key: 'autoAttendance', title: 'Tomar asistencia automática', detail: 'Marcar presentes por defecto al abrir la planilla.', icon: 'fact_check' },
  { key: 'gradeApproval', title: 'Aprobación de notas', detail: 'Coordinación revisa y aprueba las notas antes de publicarlas.', icon: 'verified' },
  { key: 'familyPortal', title: 'Portal de familias', detail: 'Permitir el acceso de acudientes a notas, asistencia y pagos.', icon: 'family_restroom' },
  { key: 'onlinePayments', title: 'Pagos en línea', detail: 'Habilitar pagos por PSE, tarjeta y billeteras digitales.', icon: 'payments' },
  { key: 'reportCards', title: 'Boletines digitales', detail: 'Generar boletines automáticos al cierre de cada periodo.', icon: 'description' },
  { key: 'publicCalendar', title: 'Calendario público', detail: 'Mostrar el calendario institucional en el sitio web.', icon: 'public' },
] as const

function saveSettings(section: string) {
  showToast('Módulo sin conexión', `La configuración de ${section} aún no está conectada con la institución.`, 'info')
}

function notConnected(message: string) {
  showToast('Módulo sin conexión', message, 'info')
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      title="Configuración"
      subtitle="Personaliza la institución, los parámetros académicos y la seguridad de la plataforma."
      eyebrow="Administración"
    >
      <template #actions>
        <BaseButton variant="outline" icon="help" @click="notConnected('El centro de ayuda aún no está conectado.')">Ayuda</BaseButton>
        <BaseButton icon="save" :loading="saving" @click="saveSettings('la configuración general')">Guardar cambios</BaseButton>
      </template>
    </PageHeader>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <BaseCard class="lg:col-span-3" padding="sm">
        <nav class="flex gap-1 overflow-x-auto scrollbar-none lg:flex-col">
          <button
            v-for="item in tabs"
            :key="item.id"
            type="button"
            class="flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[11.5px] font-medium transition"
            :class="tab === item.id ? 'bg-primary-soft font-semibold text-primary' : 'text-on-surface-variant hover:bg-surface-low hover:text-on-surface'"
            @click="tab = item.id"
          >
            <AppIcon :name="item.icon" :size="17" />
            {{ item.label }}
          </button>
        </nav>

        <div class="mt-3 hidden rounded-xl bg-gradient-to-br from-primary to-primary-container p-3.5 text-white lg:block">
          <AppIcon name="workspace_premium" :size="20" />
          <p class="mt-2 text-[11px] font-semibold">Plan Institucional</p>
          <p class="mt-1 text-[9.5px] leading-4 text-white/65">La información institucional aparecerá cuando esté registrada.</p>
        </div>
      </BaseCard>

      <div class="space-y-5 lg:col-span-9">
        <!-- Institución -->
        <BaseCard v-if="tab === 'institucion'" padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[16px] font-semibold text-on-surface">Información de la institución</p>
              <p class="mt-1 text-xs text-on-surface-variant">Datos generales que aparecen en boletines, facturas y comunicaciones.</p>
            </div>
            <span class="text-[10.5px] text-outline">Sin configurar</span>
          </div>

                    <div class="mt-5 flex flex-col gap-4 rounded-2xl border border-outline-variant/50 bg-surface-low/40 p-4 sm:flex-row sm:items-center">
            <div class="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-outline-variant/40 bg-white">
              <img v-if="logoSrc()" :src="logoSrc()!" alt="Logo institucional" class="h-full w-full object-contain p-1.5" />
              <div v-else class="gradient-primary flex h-full w-full items-center justify-center text-white">
                <AppIcon name="school" :size="32" filled />
              </div>
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-[12.5px] font-semibold text-on-surface">Logo institucional</p>
              <p class="mt-0.5 text-[10.5px] text-on-surface-variant">PNG, JPG, WEBP o SVG · máx. 2 MB. Se mostrará en el sistema.</p>
            </div>
            <div class="flex items-center gap-2">
              <input ref="logoInput" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" class="hidden" @change="onLogoSelected" />
              <BaseButton variant="outline" size="sm" icon="upload" :loading="logoSaving" @click="triggerLogoUpload">Cambiar</BaseButton>
              <BaseButton variant="ghost" size="sm" icon="delete" square aria-label="Eliminar logo" :disabled="!branding.logoUrl || logoSaving" @click="removeLogo" />
            </div>
          </div>

          <form class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2" @submit.prevent="saveInstitutionSettings()">
            <div class="sm:col-span-2">
              <label class="label">Nombre de la institución</label>
              <input v-model="settings.institution.name" class="input" placeholder="Sin registrar" />
            </div>
            <div>
              <label class="label">Sigla</label>
              <input v-model="settings.institution.shortName" class="input" placeholder="Sin registrar" />
            </div>
            <div>
              <label class="label">NIT</label>
              <input v-model="settings.institution.nit" class="input" placeholder="Sin registrar" />
            </div>
            <div class="sm:col-span-2">
              <label class="label">Dirección</label>
              <input v-model="settings.institution.address" class="input" placeholder="Sin registrar" />
            </div>
            <div>
              <label class="label">Ciudad</label>
              <input v-model="settings.institution.city" class="input" placeholder="Sin registrar" />
            </div>
            <div>
              <label class="label">Teléfono</label>
              <input v-model="settings.institution.phone" class="input" placeholder="Sin registrar" />
            </div>
            <div>
              <label class="label">Correo institucional</label>
              <input v-model="settings.institution.email" type="email" class="input" placeholder="Sin registrar" />
            </div>
            <div>
              <label class="label">Sitio web</label>
              <input v-model="settings.institution.website" class="input" placeholder="Sin registrar" />
            </div>
            <div class="sm:col-span-2">
              <label class="label">Lema institucional</label>
              <textarea v-model="settings.institution.motto" class="textarea" rows="2" placeholder="Sin registrar" />
            </div>
          </form>

          <div class="mt-5 flex justify-end gap-2 border-t border-outline-variant/40 pt-4">
            <BaseButton variant="ghost" @click="discardInstitutionChanges()">Descartar</BaseButton>
            <BaseButton icon="save" :loading="saving" @click="saveInstitutionSettings()">Guardar información</BaseButton>
          </div>
        </BaseCard>

        <!-- Apariencia -->
        <BaseCard v-else-if="tab === 'apariencia'" padding="lg">
          <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p class="text-[16px] font-semibold text-on-surface">Apariencia e identidad visual</p>
              <p class="mt-1 text-xs text-on-surface-variant">Personaliza los colores de marca de la institución. Los cambios se aplican en todo el sistema.</p>
            </div>
            <span class="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-1 text-[10px] font-semibold text-primary">
              <span class="h-1.5 w-1.5 rounded-full bg-primary" />
              Vista previa en vivo
            </span>
          </div>

          <div v-if="themeLoading" class="mt-5 space-y-3">
            <div class="skeleton h-24 w-full" />
            <div class="skeleton h-24 w-full" />
            <div class="skeleton h-24 w-full" />
          </div>

          <div v-else class="mt-5 space-y-4">
            <div
              v-for="group in THEME_GROUPS"
              :key="group.key"
              class="rounded-2xl border border-outline-variant/60 p-4"
            >
              <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div class="flex min-w-0 items-start gap-3">
                  <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-low text-primary">
                    <AppIcon :name="group.icon" :size="20" />
                  </span>
                  <div class="min-w-0">
                    <p class="text-[13px] font-semibold text-on-surface">{{ group.label }}</p>
                    <p class="mt-0.5 text-[10.5px] leading-4 text-on-surface-variant">{{ group.description }}</p>
                    <div class="mt-2 flex flex-wrap items-center gap-1.5">
                      <span class="text-[9.5px] font-medium text-outline">Afecta a:</span>
                      <span v-if="group.key === 'primary'" class="chip bg-primary-soft text-primary">botones</span>
                      <span v-if="group.key === 'primary'" class="chip bg-surface-low text-on-surface-variant">menú activo</span>
                      <span v-if="group.key === 'primary'" class="chip bg-surface-low text-on-surface-variant">gradientes</span>
                      <span v-if="group.key === 'secondary'" class="chip bg-secondary-soft text-secondary">acentos</span>
                      <span v-if="group.key === 'secondary'" class="chip bg-surface-low text-on-surface-variant">etiquetas</span>
                      <span v-if="group.key === 'tertiary'" class="chip bg-tertiary-soft text-tertiary">apoyos</span>
                      <span v-if="group.key === 'tertiary'" class="chip bg-surface-low text-on-surface-variant">detalles</span>
                    </div>
                  </div>
                </div>

                <div class="flex shrink-0 items-center gap-2 sm:pl-4">
                  <label class="relative flex h-11 w-11 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-outline-variant/70 shadow-sm" :style="{ backgroundColor: visual[group.key] }" :title="'Elegir ' + group.label.toLowerCase()">
                    <input
                      v-model="visual[group.key]"
                      type="color"
                      class="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                      :aria-label="group.label"
                    />
                    <AppIcon name="edit" :size="16" class="pointer-events-none text-white drop-shadow" />
                  </label>
                  <div class="w-32">
                    <label class="label !mb-1">Hex</label>
                    <input
                      v-model="visual[group.key]"
                      class="input !py-2 font-mono text-[12px] uppercase"
                      maxlength="7"
                      placeholder="#000000"
                      @blur="normalizeGroup(group.key)"
                    />
                  </div>
                  <BaseButton
                    v-if="hasEyeDropper"
                    variant="outline"
                    size="sm"
                    icon="colorize"
                    class="mt-5"
                    type="button"
                    @click="pickColor(group.key)"
                  >Gotero</BaseButton>
                </div>
              </div>
            </div>

            <div class="rounded-2xl border border-outline-variant/50 bg-surface-low/40 p-4">
              <div class="flex items-center justify-between gap-3">
                <div>
                  <p class="text-[12px] font-semibold text-on-surface">Vista previa</p>
                  <p class="mt-0.5 text-[10.5px] text-on-surface-variant">Así se verán los componentes con los colores elegidos.</p>
                </div>
                <span class="text-[10px] text-outline">Solo marca (los estados se mantienen)</span>
              </div>
              <div class="mt-3 flex flex-wrap items-center gap-2">
                <span class="inline-flex items-center rounded-full bg-primary px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm">Botón principal</span>
                <span class="inline-flex items-center rounded-full bg-secondary-container px-3 py-1.5 text-[11px] font-semibold text-on-primary-soft">Secundario</span>
                <span class="inline-flex items-center rounded-full bg-primary-soft px-3 py-1.5 text-[11px] font-semibold text-primary">Suave</span>
                <span class="inline-flex items-center rounded-full bg-tertiary-soft px-3 py-1.5 text-[11px] font-semibold text-tertiary">Apoyo</span>
                <span class="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-white px-3 py-1.5 text-[11px] font-semibold text-primary">
                  <span class="h-1.5 w-1.5 rounded-full bg-primary" /> Activo
                </span>
              </div>
              <div class="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-surface-container">
                <div class="h-full w-2/3 rounded-full" style="background: linear-gradient(90deg, var(--color-primary), var(--color-secondary));"></div>
              </div>
            </div>

            <p class="text-[10.5px] leading-4 text-on-surface-variant">
              <AppIcon name="info" :size="14" class="mr-1 inline align-[-2px] text-primary" />
              Los colores de estado (éxito, alerta, error) no cambian, para mantener su significado. Si tu institución usa solo 2 colores, puedes dejar el tercero en su valor por defecto.
            </p>
          </div>

          <div class="mt-5 flex flex-wrap justify-end gap-2 border-t border-outline-variant/40 pt-4">
            <BaseButton variant="ghost" @click="discardVisualChanges">Descartar</BaseButton>
            <BaseButton variant="outline" icon="restart_alt" @click="resetVisualToDefaults">Restablecer valores por defecto</BaseButton>
            <BaseButton icon="save" :loading="themeSaving" :disabled="!themeCanEdit" @click="saveVisualSettings">Guardar apariencia</BaseButton>
          </div>
        </BaseCard>

        <!-- Académico -->
        <BaseCard v-else-if="tab === 'academico'" padding="lg">
          <div>
            <p class="text-[16px] font-semibold text-on-surface">Parámetros académicos</p>
            <p class="mt-1 text-xs text-on-surface-variant">Escala de valoración, periodos y reglas generales del año escolar.</p>
          </div>

          <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label class="label">Año escolar</label>
              <input v-model.number="settings.academic.year" type="number" class="input" />
            </div>
            <div>
              <label class="label">Periodos académicos</label>
              <input v-model.number="settings.academic.periods" type="number" min="2" max="6" class="input" />
            </div>
            <div>
              <label class="label">Nota mínima (escala)</label>
              <input v-model.number="settings.academic.scaleMin" type="number" step="0.1" class="input" />
            </div>
            <div>
              <label class="label">Nota máxima (escala)</label>
              <input v-model.number="settings.academic.scaleMax" type="number" step="0.1" class="input" />
            </div>
            <div>
              <label class="label">Nota de aprobación</label>
              <input v-model.number="settings.academic.passingGrade" type="number" step="0.1" class="input" />
            </div>
            <div>
              <label class="label">Máximo de estudiantes por curso</label>
              <input v-model.number="settings.academic.maxStudents" type="number" class="input" placeholder="Sin registrar" />
            </div>
            <div class="sm:col-span-2">
              <label class="label">Jornada y horario</label>
              <input v-model="settings.academic.schedule" class="input" placeholder="Sin registrar" />
            </div>
            <div class="sm:col-span-2">
              <label class="label">Meta de asistencia institucional (%)</label>
              <input v-model.number="settings.academic.attendanceGoal" type="number" min="0" max="100" class="input" placeholder="Sin registrar" />
            </div>
          </div>

          <div class="mt-5 rounded-2xl border border-outline-variant/50 p-4">
            <div class="flex items-center gap-2">
              <AppIcon name="info" :size="16" class="text-primary" />
              <p class="text-[11.5px] font-semibold text-on-surface">Escala de valoración colombiana</p>
            </div>
            <div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div class="rounded-xl bg-error-soft/50 p-2.5 text-center"><p class="text-[9px] text-on-surface-variant">Bajo</p><p class="text-[11px] font-bold text-error">1.0 – 2.9</p></div>
              <div class="rounded-xl bg-warning-soft/50 p-2.5 text-center"><p class="text-[9px] text-on-surface-variant">Básico</p><p class="text-[11px] font-bold text-warning">3.0 – 3.9</p></div>
              <div class="rounded-xl bg-primary-soft/50 p-2.5 text-center"><p class="text-[9px] text-on-surface-variant">Alto</p><p class="text-[11px] font-bold text-primary">4.0 – 4.5</p></div>
              <div class="rounded-xl bg-success-soft/60 p-2.5 text-center"><p class="text-[9px] text-on-surface-variant">Superior</p><p class="text-[11px] font-bold text-success">4.6 – 5.0</p></div>
            </div>
          </div>

          <div class="mt-5 space-y-2.5">
            <div v-for="flag in roleFlags" :key="flag.key" class="flex items-center gap-3 rounded-xl border border-outline-variant/50 p-3">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-low text-on-surface-variant"><AppIcon :name="flag.icon" :size="17" /></span>
              <div class="min-w-0 flex-1">
                <p class="text-[11.5px] font-semibold text-on-surface">{{ flag.title }}</p>
                <p class="mt-0.5 text-[10px] leading-4 text-on-surface-variant">{{ flag.detail }}</p>
              </div>
              <button
                type="button"
                role="switch"
                :aria-checked="settings.flags[flag.key]"
                class="relative h-6 w-11 shrink-0 rounded-full transition"
                :class="settings.flags[flag.key] ? 'bg-primary' : 'bg-surface-container'"
                @click="settings.flags[flag.key] = !settings.flags[flag.key]"
              >
                <span class="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all" :class="settings.flags[flag.key] ? 'left-[22px]' : 'left-0.5'" />
              </button>
            </div>
          </div>

          <div class="mt-5 flex justify-end gap-2 border-t border-outline-variant/40 pt-4">
            <BaseButton variant="ghost" @click="saveSettings('los parámetros académicos')">Restablecer</BaseButton>
            <BaseButton icon="save" :loading="saving" @click="saveSettings('los parámetros académicos')">Guardar parámetros</BaseButton>
          </div>
        </BaseCard>

        <!-- Usuarios -->
        <BaseCard v-else-if="tab === 'usuarios'" padding="none">
          <div class="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <p class="text-[16px] font-semibold text-on-surface">Usuarios y roles</p>
              <p class="mt-1 text-xs text-on-surface-variant">Administra el acceso del personal y las familias a la plataforma.</p>
            </div>
            <BaseButton icon="person_add" size="sm" @click="notConnected('La invitación de usuarios aún no está conectada.')">Invitar usuario</BaseButton>
          </div>

          <div class="grid grid-cols-1 gap-3 px-5 pb-5 sm:grid-cols-3 sm:px-6">
            <div v-for="role in [
              { label: 'Administradores', icon: 'admin_panel_settings', tone: 'bg-primary-soft text-primary' },
              { label: 'Docentes', icon: 'co_present', tone: 'bg-success-soft text-success' },
              { label: 'Acudientes', icon: 'family_restroom', tone: 'bg-secondary-soft text-secondary' },
            ]" :key="role.label" class="flex items-center gap-3 rounded-xl border border-outline-variant/50 p-3">
              <span class="flex h-10 w-10 items-center justify-center rounded-xl" :class="role.tone"><AppIcon :name="role.icon" :size="19" /></span>
              <div><p class="text-[15px] font-bold text-on-surface">—</p><p class="text-[9.5px] text-on-surface-variant">{{ role.label }}</p></div>
            </div>
          </div>

          <EmptyState
            icon="manage_accounts"
            title="Sin usuarios registrados"
            description="Cuando existan cuentas asociadas a la institución, aparecerán aquí."
          />
        </BaseCard>

        <!-- Notificaciones -->
        <BaseCard v-else-if="tab === 'notificaciones'" padding="lg">
          <div>
            <p class="text-[16px] font-semibold text-on-surface">Preferencias de notificación</p>
            <p class="mt-1 text-xs text-on-surface-variant">Define qué avisos recibe la comunidad y por qué canales.</p>
          </div>
          <div class="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div v-for="option in notificationOptions" :key="option.key" class="flex items-start gap-3 rounded-xl border border-outline-variant/50 p-3">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-low text-on-surface-variant"><AppIcon :name="option.icon" :size="17" /></span>
              <div class="min-w-0 flex-1">
                <p class="text-[11.5px] font-semibold text-on-surface">{{ option.title }}</p>
                <p class="mt-0.5 text-[9.5px] leading-4 text-on-surface-variant">{{ option.detail }}</p>
              </div>
              <button
                type="button"
                role="switch"
                :aria-checked="settings.notifications[option.key]"
                class="relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition"
                :class="settings.notifications[option.key] ? 'bg-primary' : 'bg-surface-container'"
                @click="settings.notifications[option.key] = !settings.notifications[option.key]"
              >
                <span class="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all" :class="settings.notifications[option.key] ? 'left-[18px]' : 'left-0.5'" />
              </button>
            </div>
          </div>
          <div class="mt-5 flex justify-end gap-2 border-t border-outline-variant/40 pt-4">
            <BaseButton variant="ghost" @click="saveSettings('las notificaciones')">Restablecer</BaseButton>
            <BaseButton icon="save" :loading="saving" @click="saveSettings('las notificaciones')">Guardar preferencias</BaseButton>
          </div>
        </BaseCard>

        <!-- Seguridad -->
        <template v-else>
          <BaseCard padding="lg">
            <div>
              <p class="text-[16px] font-semibold text-on-surface">Seguridad de la cuenta</p>
              <p class="mt-1 text-xs text-on-surface-variant">Protege el acceso de los usuarios y revisa la actividad de la plataforma.</p>
            </div>
            <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label class="label">Tiempo de sesión</label>
                <select v-model="settings.security.sessionTimeout" class="select">
                  <option value="">Sin configurar</option>
                  <option>15 minutos</option><option>30 minutos</option><option>1 hora</option><option>4 horas</option>
                </select>
              </div>
              <div>
                <label class="label">Política de contraseñas</label>
                <select v-model="settings.security.passwordPolicy" class="select">
                  <option value="">Sin configurar</option>
                  <option>Básica</option><option>Media</option><option>Fuerte</option>
                </select>
              </div>
            </div>

            <div class="mt-4 space-y-2.5">
              <div v-for="flag in [
                { key: 'twoFactor', title: 'Autenticación de dos factores', detail: 'Solicitar un código adicional al iniciar sesión.', icon: 'security' },
                { key: 'auditLog', title: 'Registro de auditoría', detail: 'Guardar un historial de acciones de los usuarios.', icon: 'history' },
                { key: 'loginAlerts', title: 'Alertas de inicio de sesión', detail: 'Notificar accesos desde dispositivos nuevos.', icon: 'devices' },
              ]" :key="flag.key" class="flex items-center gap-3 rounded-xl border border-outline-variant/50 p-3">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-low text-on-surface-variant"><AppIcon :name="flag.icon" :size="17" /></span>
                <div class="min-w-0 flex-1"><p class="text-[11.5px] font-semibold text-on-surface">{{ flag.title }}</p><p class="mt-0.5 text-[9.5px] leading-4 text-on-surface-variant">{{ flag.detail }}</p></div>
                <button
                  type="button"
                  role="switch"
                  :aria-checked="settings.security[flag.key as 'twoFactor' | 'auditLog' | 'loginAlerts']"
                  class="relative h-6 w-11 shrink-0 rounded-full transition"
                  :class="settings.security[flag.key as 'twoFactor' | 'auditLog' | 'loginAlerts'] ? 'bg-primary' : 'bg-surface-container'"
                  @click="settings.security[flag.key as 'twoFactor' | 'auditLog' | 'loginAlerts'] = !settings.security[flag.key as 'twoFactor' | 'auditLog' | 'loginAlerts']"
                >
                  <span class="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all" :class="settings.security[flag.key as 'twoFactor' | 'auditLog' | 'loginAlerts'] ? 'left-[22px]' : 'left-0.5'" />
                </button>
              </div>
            </div>

            <div class="mt-5 flex flex-wrap justify-end gap-2 border-t border-outline-variant/40 pt-4">
              <BaseButton variant="outline" icon="lock_reset" @click="notConnected('El cambio de contraseña aún no está conectado.')">Cambiar contraseña</BaseButton>
              <BaseButton icon="save" :loading="saving" @click="saveSettings('la seguridad')">Guardar seguridad</BaseButton>
            </div>
          </BaseCard>

          <BaseCard padding="lg" class="border-error/30">
            <div class="flex items-start gap-3">
              <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-error-soft text-error"><AppIcon name="warning" :size="20" /></span>
              <div class="min-w-0 flex-1">
                <p class="text-[14px] font-semibold text-on-surface">Zona de riesgo</p>
                <p class="mt-1 text-[10.5px] leading-4 text-on-surface-variant">Estas acciones afectan la configuración institucional y aún no están conectadas.</p>
                <div class="mt-3 flex flex-wrap gap-2">
                  <BaseButton variant="outline" size="sm" icon="restart_alt" @click="notConnected('El restablecimiento de configuración aún no está conectado.')">Restablecer configuración</BaseButton>
                  <BaseButton variant="danger" size="sm" icon="delete_forever" @click="notConnected('El archivado del año escolar aún no está conectado.')">Archivar año escolar</BaseButton>
                </div>
              </div>
            </div>
          </BaseCard>
        </template>
      </div>
    </div>
  </div>
</template>
