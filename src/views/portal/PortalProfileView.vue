<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ApiError, logout, updateMyData, type FamilyMember, type MyDataPatch } from '@/lib/api'
import { documentLabel, documentShort } from '@/lib/documents'
import { formatDateNumeric } from '@/lib/format'
import {
  account,
  clearAccount,
  displayName,
  documentNumber,
  documentType,
  email,
  linkedStudent,
  loadAccount,
  memberName,
  ownEmail,
  role,
  roleLabel,
} from '@/stores/account'
import { setIdentity } from '@/stores/session'
import { clearEnrolledStudents } from '@/stores/students'
import { useDemoStore } from '@/stores/demo'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import Avatar from '@/components/ui/Avatar.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const router = useRouter()
const { showToast } = useDemoStore()

const loading = computed(() => account.loading || (!account.data && !account.error))
const error = computed(() => account.error)
const person = computed(() => account.data?.persona ?? null)
const details = computed(() => account.data?.datos_basicos ?? null)

const fullDocument = computed(() => {
  if (!documentNumber.value) return 'Documento no registrado'
  return `${documentLabel(documentType.value)} · ${documentNumber.value}`
})

const hasDirectEmail = computed(() => Boolean(ownEmail.value))
const studentEmailNotice = computed(() => role.value === 'student' && !hasDirectEmail.value)

const personRows = computed(() => [
  { icon: 'badge', label: 'Documento de identidad', value: fullDocument.value },
  { icon: 'cake', label: 'Fecha de nacimiento', value: formatDate(person.value?.per_fechanacimiento) || 'No registrada' },
  { icon: 'home', label: 'Dirección', value: details.value?.dba_direccion || 'No registrada' },
  { icon: 'call', label: 'Teléfono', value: details.value?.dba_telefono || 'No registrado' },
  {
    icon: 'smartphone',
    label: 'Celular',
    value: details.value?.dba_celular != null ? String(details.value.dba_celular) : 'No registrado',
  },
  { icon: 'mail', label: 'Correo', value: email.value || 'No registrado' },
  { icon: 'work', label: 'Ocupación', value: details.value?.dba_ocupacion || 'No registrada' },
  { icon: 'layers', label: 'Estrato', value: details.value?.dba_estrato || 'No registrado' },
])

const familyTitle = computed(() => (role.value === 'guardian' ? 'Mis estudiantes' : 'Mi acudiente'))
const familySubtitle = computed(() =>
  role.value === 'guardian'
    ? 'Estudiantes vinculados a tu cuenta.'
    : 'Persona que recibe el código de acceso y responde por ti.',
)

const studentName = computed(() => (linkedStudent.value ? memberName(linkedStudent.value) : ''))
const heroSubtitle = computed(() => {
  if (role.value === 'guardian') return studentName.value ? `Acudiente de ${studentName.value}` : 'Acudiente'
  return 'Estudiante'
})

const editOpen = ref(false)
const saving = ref(false)
const formError = ref('')

const form = reactive({
  direccion: '',
  telefono: '',
  celular: '',
  ocupacion: '',
})

function formatDate(value?: string | null): string {
  if (!value) return ''
  const date = value.slice(0, 10)
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? formatDateNumeric(date) : value
}

function familyDocument(member: FamilyMember): string {
  if (!member.documento) return 'Documento no registrado'
  return `${documentShort(member.tipo_documento)} ${member.documento}`
}

function familyBadge(member: FamilyMember): string {
  if (member.relacion === 'estudiante') return 'Estudiante'
  if (member.parentesco === 1) return member.principal ? 'Padre · principal' : 'Padre'
  if (member.parentesco === 2) return member.principal ? 'Madre · principal' : 'Madre'
  if (member.principal) return 'Acudiente principal'
  return 'Acudiente'
}

function openEdit() {
  form.direccion = details.value?.dba_direccion ?? ''
  form.telefono = details.value?.dba_telefono ?? ''
  form.celular = details.value?.dba_celular != null ? String(details.value.dba_celular) : ''
  form.ocupacion = details.value?.dba_ocupacion ?? ''
  formError.value = ''
  editOpen.value = true
}

async function saveContact() {
  formError.value = ''
  const celular = form.celular.replace(/\D/g, '')
  const patch: MyDataPatch = {
    direccion: form.direccion.trim() || null,
    telefono: form.telefono.trim() || null,
    celular: celular ? Number(celular) : null,
    ocupacion: form.ocupacion.trim() || null,
  }

  if (patch.celular != null && !Number.isSafeInteger(patch.celular)) {
    formError.value = 'El celular debe ser un número válido.'
    return
  }

  saving.value = true
  try {
    await updateMyData(patch)
    await loadAccount(true)
    editOpen.value = false
    showToast('Datos actualizados', 'Tu información de contacto se guardó correctamente.', 'success')
  } catch (cause) {
    formError.value =
      cause instanceof ApiError ? cause.message : 'No se pudieron guardar los cambios.'
  } finally {
    saving.value = false
  }
}

function retry() {
  void loadAccount(true)
}

async function leave() {
  try {
    await logout()
  } catch {
    // La sesión pudo haber expirado; igualmente se limpia el estado local.
  }
  setIdentity(null)
  clearAccount()
  clearEnrolledStudents()
  router.push('/login')
}

onMounted(() => {
  void loadAccount()
})
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      :title="role === 'guardian' ? 'Mi perfil de acudiente' : 'Mi perfil'"
      :subtitle="`Información personal registrada para ${displayName}.`"
      :eyebrow="roleLabel"
      back-to="/portal"
      back-label="Volver al inicio"
    >
      <template #actions>
        <BaseButton variant="outline" icon="edit" @click="openEdit">Actualizar contacto</BaseButton>
        <BaseButton variant="ghost" icon="logout" @click="leave">Cerrar sesión</BaseButton>
      </template>
    </PageHeader>

    <div v-if="loading" class="flex items-center justify-center gap-2 py-24 text-sm text-on-surface-variant">
      <AppIcon name="progress_activity" :size="20" class="animate-spin text-primary" />
      Cargando tu perfil...
    </div>

    <div
      v-else-if="error"
      class="mx-auto max-w-lg rounded-2xl border border-error/20 bg-error-soft/40 p-6 text-center"
    >
      <AppIcon name="error" :size="30" class="mx-auto text-error" />
      <p class="mt-2 text-sm font-semibold text-on-surface">No se pudo cargar el perfil</p>
      <p class="mt-1 text-xs leading-5 text-on-surface-variant">{{ error }}</p>
      <BaseButton class="mt-4" icon="refresh" @click="retry">Reintentar</BaseButton>
    </div>

    <template v-else>
      <BaseCard class="gradient-primary relative overflow-hidden text-white" padding="lg">
        <div class="hero-pattern absolute inset-0 opacity-50" />
        <div class="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div class="flex items-center gap-4">
            <Avatar :name="displayName" :size="72" ring />
            <div class="min-w-0">
              <p class="text-[10px] uppercase tracking-[0.12em] text-white/60">
                {{ roleLabel }} · {{ documentShort(documentType) }}
              </p>
              <p class="mt-1 text-[22px] font-semibold leading-tight">{{ displayName }}</p>
              <p class="mt-1 text-[11.5px] text-white/70">{{ fullDocument }}</p>
              <p class="mt-1 text-[11px] text-white/60">{{ heroSubtitle }}</p>
              <div class="mt-2 flex flex-wrap items-center gap-2">
                <span class="rounded-full bg-[#6ffbbe]/20 px-2.5 py-1 text-[9.5px] font-semibold text-[#6ffbbe]">
                  Sesión verificada
                </span>
                <span
                  v-if="role === 'student'"
                  class="rounded-full bg-white/15 px-2.5 py-1 text-[9.5px] font-medium text-white/85"
                >
                  Código al correo del acudiente
                </span>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-2xl bg-white/10 px-4 py-3">
              <p class="text-[9px] uppercase tracking-[0.08em] text-white/55">Cuenta</p>
              <p class="mt-1 text-[13px] font-semibold">{{ roleLabel }}</p>
            </div>
            <div class="rounded-2xl bg-white/10 px-4 py-3">
              <p class="text-[9px] uppercase tracking-[0.08em] text-white/55">Vínculos</p>
              <p class="mt-1 text-[13px] font-semibold">{{ account.family.length }}</p>
            </div>
          </div>
        </div>
      </BaseCard>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div class="space-y-5 xl:col-span-8">
          <BaseCard padding="lg">
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="text-[15px] font-semibold text-on-surface">Datos personales</p>
                <p class="mt-1 text-xs text-on-surface-variant">
                  Información registrada en tu cuenta de Schola-Web.
                </p>
              </div>
              <BaseBadge tone="success" dot>Verificado</BaseBadge>
            </div>
            <div class="mt-4 grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2">
              <div
                v-for="row in personRows"
                :key="row.label"
                class="flex items-start gap-2.5 border-b border-outline-variant/30 py-2.5 last:border-0"
              >
                <AppIcon :name="row.icon" :size="17" class="mt-0.5 shrink-0 text-outline" />
                <div class="min-w-0">
                  <p class="text-[9.5px] uppercase tracking-[0.04em] text-outline">{{ row.label }}</p>
                  <p class="mt-0.5 truncate text-[11.5px] font-medium text-on-surface">{{ row.value }}</p>
                </div>
              </div>
            </div>
          </BaseCard>

          <BaseCard v-if="studentEmailNotice" padding="lg">
            <div class="flex items-start gap-3">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-info-soft text-info">
                <AppIcon name="mark_email_read" :size="18" />
              </span>
              <div>
                <p class="text-[12px] font-semibold text-on-surface">¿Dónde llega tu código?</p>
                <p class="mt-1 text-[11px] leading-5 text-on-surface-variant">
                  Como estudiante no registras correo propio: el código de acceso se envía al correo del
                  acudiente principal
                  <span v-if="email" class="font-semibold text-on-surface">({{ email }})</span>.
                </p>
              </div>
            </div>
          </BaseCard>

          <BaseCard padding="none">
            <div class="flex items-start justify-between gap-3 p-5 sm:px-6">
              <div>
                <p class="text-[15px] font-semibold text-on-surface">{{ familyTitle }}</p>
                <p class="mt-1 text-xs text-on-surface-variant">{{ familySubtitle }}</p>
              </div>
              <BaseBadge tone="neutral">{{ account.family.length }}</BaseBadge>
            </div>
            <div
              v-if="account.family.length"
              class="divide-y divide-outline-variant/40 border-t border-outline-variant/40"
            >
              <div
                v-for="member in account.family"
                :key="`${member.relacion}-${member.persona_id}`"
                class="flex items-center gap-3 px-5 py-3 sm:px-6"
              >
                <Avatar :name="memberName(member)" :size="40" />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-[12px] font-semibold text-on-surface">{{ memberName(member) }}</p>
                  <p class="mt-0.5 truncate text-[10px] text-on-surface-variant">
                    {{ familyDocument(member) }}
                    <span v-if="member.correo"> · {{ member.correo }}</span>
                  </p>
                </div>
                <BaseBadge :tone="member.principal ? 'primary' : 'secondary'">
                  {{ familyBadge(member) }}
                </BaseBadge>
              </div>
            </div>
            <div
              v-else
              class="border-t border-outline-variant/40 px-5 py-6 text-center text-[11px] text-on-surface-variant sm:px-6"
            >
              No hay vínculos familiares registrados para esta cuenta.
            </div>
          </BaseCard>
        </div>

        <div class="space-y-5 xl:col-span-4">
          <BaseCard padding="lg">
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="text-[15px] font-semibold text-on-surface">Acceso a la plataforma</p>
                <p class="mt-1 text-xs text-on-surface-variant">Sin contraseña: código de un solo uso.</p>
              </div>
              <AppIcon name="lock" :size="18" class="text-primary" />
            </div>
            <div class="mt-4 space-y-1">
              <div class="flex items-center justify-between gap-3 border-b border-outline-variant/30 py-2">
                <span class="text-[10px] text-on-surface-variant">Documento</span>
                <span class="text-[10.5px] font-semibold text-on-surface">{{ documentShort(documentType) }} {{ documentNumber || '—' }}</span>
              </div>
              <div class="flex items-center justify-between gap-3 border-b border-outline-variant/30 py-2">
                <span class="text-[10px] text-on-surface-variant">Correo de acceso</span>
                <span class="max-w-[60%] truncate text-right text-[10.5px] font-semibold text-on-surface">{{ email || 'No registrado' }}</span>
              </div>
              <div class="flex items-center justify-between gap-3 py-2">
                <span class="text-[10px] text-on-surface-variant">Rol</span>
                <span class="text-[10.5px] font-semibold text-on-surface">{{ roleLabel }}</span>
              </div>
            </div>
            <div class="mt-3 flex items-start gap-2 rounded-xl bg-surface-low/70 p-3">
              <AppIcon name="shield" :size="15" class="mt-0.5 text-primary" />
              <p class="text-[10px] leading-4 text-on-surface-variant">
                Solo tú puedes consultar estos datos. El código de acceso caduca a los 10 minutos y se
                consume al ingresar.
              </p>
            </div>
          </BaseCard>

          <BaseCard padding="lg">
            <div class="flex items-start gap-3">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <AppIcon name="family_restroom" :size="18" />
              </span>
              <div>
                <p class="text-[12px] font-semibold text-on-surface">Datos vinculados</p>
                <p class="mt-1 text-[11px] leading-5 text-on-surface-variant">
                  {{ role === 'guardian'
                    ? 'Tu cuenta muestra los estudiantes que tienes vinculados.'
                    : 'Tu cuenta muestra el acudiente principal que responde por ti.' }}
                </p>
              </div>
            </div>
          </BaseCard>
        </div>
      </div>
    </template>

    <BaseModal
      v-model="editOpen"
      title="Actualizar datos de contacto"
      description="Solo se modifican los campos de contacto de tu propia cuenta."
      size="md"
    >
      <div class="space-y-4">
        <div>
          <label class="label" for="profile-address">Dirección</label>
          <input id="profile-address" v-model="form.direccion" class="input" maxlength="200" />
        </div>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label class="label" for="profile-phone">Teléfono</label>
            <input id="profile-phone" v-model="form.telefono" class="input" maxlength="80" />
          </div>
          <div>
            <label class="label" for="profile-mobile">Celular</label>
            <input
              id="profile-mobile"
              v-model="form.celular"
              class="input"
              inputmode="numeric"
              maxlength="15"
            />
          </div>
        </div>
        <div>
          <label class="label" for="profile-occupation">Ocupación</label>
          <input id="profile-occupation" v-model="form.ocupacion" class="input" maxlength="150" />
        </div>
        <p v-if="formError" role="alert" class="rounded-xl bg-error-soft p-3 text-xs text-error">
          {{ formError }}
        </p>
        <div class="flex items-start gap-2 rounded-xl bg-info-soft/60 p-3">
          <AppIcon name="info" :size="16" class="mt-0.5 text-info" />
          <p class="text-[10.5px] leading-4 text-on-surface-variant">
            El correo, el nombre y el documento no se pueden cambiar desde aquí.
          </p>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="editOpen = false">Cancelar</BaseButton>
        <BaseButton icon="save" :loading="saving" @click="saveContact">Guardar cambios</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
