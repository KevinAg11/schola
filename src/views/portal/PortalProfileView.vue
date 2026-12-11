<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { Student } from '@/types'
import { useDemoStore } from '@/stores/demo'
import {
  attendanceHistory,
  currentStudent,
  DEMO_DATE,
  institution,
  invoices,
  subjectGrades,
} from '@/mocks/data'
import {
  attendanceLabel,
  attendanceTone,
  formatCOP,
  formatDateLong,
  formatDateNumeric,
  gradeTone,
  riskLabel,
} from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import Avatar from '@/components/ui/Avatar.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { showToast } = useDemoStore()

const profile = reactive<Student>({ ...currentStudent })
const fullName = computed(() => `${profile.firstName} ${profile.lastName}`)

const average = computed(
  () => subjectGrades.reduce((sum, subject) => sum + subject.average, 0) / subjectGrades.length,
)
const bestSubjects = computed(() => [...subjectGrades].sort((a, b) => b.average - a.average).slice(0, 4))
const attendanceRate = computed(() => {
  const present = attendanceHistory.filter((record) => record.status === 'present').length
  const late = attendanceHistory.filter((record) => record.status === 'late').length
  const excused = attendanceHistory.filter((record) => record.status === 'excused').length
  return Math.round(((present + late + excused) / attendanceHistory.length) * 100)
})
const lastRecords = computed(() => [...attendanceHistory].slice(-5).reverse())

const billing = computed(() => {
  const own = invoices.filter((invoice) => invoice.student.includes('Camila'))
  const pending = own.filter((invoice) => invoice.status !== 'Pagada')
  const paid = own.filter((invoice) => invoice.status === 'Pagada')
  return {
    pendingTotal: pending.reduce((sum, invoice) => sum + invoice.amount, 0),
    paidTotal: paid.reduce((sum, invoice) => sum + invoice.amount, 0),
  }
})

const personalRows = computed(() => [
  { icon: 'badge', label: 'Documento de identidad', value: profile.document },
  { icon: 'cake', label: 'Fecha de nacimiento', value: formatDateNumeric(profile.birthDate) },
  { icon: 'home', label: 'Dirección', value: profile.address },
  { icon: 'mail', label: 'Correo institucional', value: profile.email },
  { icon: 'call', label: 'Teléfono', value: profile.phone },
  { icon: 'local_hospital', label: 'EPS', value: profile.eps },
])

const guardianRows = [
  { icon: 'person', label: 'Acudiente principal', value: currentStudent.guardian },
  { icon: 'call', label: 'Teléfono de contacto', value: currentStudent.guardianPhone },
  { icon: 'mail', label: 'Correo del acudiente', value: 'paula.rojas@correo.com' },
  { icon: 'work', label: 'Ocupación', value: 'Ingeniera de sistemas' },
]

const documents = [
  { name: 'Registro civil de nacimiento', meta: 'PDF · 1.2 MB', icon: 'description', tone: 'bg-primary-soft text-primary', date: '2020-01-27' },
  { name: 'Certificado de EPS', meta: 'PDF · 680 KB', icon: 'health_and_safety', tone: 'bg-success-soft text-success', date: '2026-01-15' },
  { name: 'Boletín Periodo 1 · 2026', meta: 'PDF · 940 KB', icon: 'summarize', tone: 'bg-warning-soft text-warning', date: '2026-03-20' },
  { name: 'Autorización de salida', meta: 'PDF · 320 KB', icon: 'verified_user', tone: 'bg-secondary-soft text-secondary', date: '2026-02-03' },
]

const health = [
  { icon: 'bloodtype', label: 'Tipo de sangre', value: 'O+' },
  { icon: 'local_hospital', label: 'EPS', value: profile.eps },
  { icon: 'warning', label: 'Alergias', value: 'Ninguna registrada' },
  { icon: 'medication', label: 'Medicamentos', value: 'No aplica' },
]

/* ---------------- Edición simulada ---------------- */
const editOpen = ref(false)
const saving = ref(false)
const form = reactive({
  phone: profile.phone,
  email: profile.email,
  address: profile.address,
  eps: profile.eps,
  guardian: profile.guardian,
  guardianPhone: profile.guardianPhone,
  observations: profile.observations,
})

function openEdit() {
  form.phone = profile.phone
  form.email = profile.email
  form.address = profile.address
  form.eps = profile.eps
  form.guardian = profile.guardian
  form.guardianPhone = profile.guardianPhone
  form.observations = profile.observations
  editOpen.value = true
}

function saveProfile() {
  if (!form.guardianPhone.trim() || !form.address.trim()) {
    showToast('Datos incompletos', 'El teléfono del acudiente y la dirección son obligatorios.', 'warning')
    return
  }
  saving.value = true
  window.setTimeout(() => {
    Object.assign(profile, {
      phone: form.phone,
      email: form.email,
      address: form.address,
      eps: form.eps,
      guardian: form.guardian,
      guardianPhone: form.guardianPhone,
      observations: form.observations,
    })
    saving.value = false
    editOpen.value = false
    showToast('Datos actualizados', 'La información del estudiante se guardó en la maqueta.', 'success')
  }, 500)
}

function downloadFicha() {
  showToast('Ficha descargada', 'La ficha del estudiante se descargaría en PDF en la versión final.', 'info')
}

function downloadDocument(name: string) {
  showToast('Descarga simulada', `${name} se descargaría en la versión final.`, 'info')
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      title="Perfil de la estudiante"
      subtitle="Información personal, académica y de contacto de Camila Andrea Álvarez Rojas."
      :eyebrow="`${institution.period} · ${institution.year}`"
      back-to="/portal"
      back-label="Volver al inicio"
    >
      <template #actions>
        <BaseButton variant="outline" icon="download" @click="downloadFicha">Descargar ficha</BaseButton>
        <BaseButton icon="edit" @click="openEdit">Actualizar datos</BaseButton>
      </template>
    </PageHeader>

    <BaseCard class="gradient-primary relative overflow-hidden text-white" padding="lg">
      <div class="hero-pattern absolute inset-0 opacity-50" />
      <div class="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div class="flex items-center gap-4">
          <Avatar :name="fullName" :size="72" ring />
          <div>
            <p class="text-[10px] uppercase tracking-[0.12em] text-white/60">Estudiante · {{ profile.id }}</p>
            <p class="mt-1 text-[22px] font-semibold leading-tight">{{ fullName }}</p>
            <p class="mt-1 text-[11.5px] text-white/70">{{ profile.grade }}{{ profile.section }} · Jornada mañana · {{ institution.name }}</p>
            <div class="mt-2 flex flex-wrap items-center gap-2">
              <span class="rounded-full bg-[#6ffbbe]/20 px-2.5 py-1 text-[9.5px] font-semibold text-[#6ffbbe]">{{ profile.status }}</span>
              <span class="rounded-full bg-white/15 px-2.5 py-1 text-[9.5px] font-medium text-white/85">Riesgo {{ riskLabel(profile.risk).toLowerCase() }}</span>
              <span class="rounded-full bg-white/15 px-2.5 py-1 text-[9.5px] font-medium text-white/85">Matrícula {{ formatDateNumeric(profile.joinDate) }}</span>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-2">
          <div class="rounded-2xl bg-white/10 px-4 py-3 text-center backdrop-blur">
            <p class="text-[9px] uppercase tracking-[0.08em] text-white/55">Promedio</p>
            <p class="mt-1 text-[24px] font-bold leading-none">{{ average.toFixed(1) }}</p>
            <p class="text-[8.5px] text-white/55">de 5.0</p>
          </div>
          <div class="rounded-2xl bg-white/10 px-4 py-3 text-center backdrop-blur">
            <p class="text-[9px] uppercase tracking-[0.08em] text-white/55">Asistencia</p>
            <p class="mt-1 text-[24px] font-bold leading-none">{{ attendanceRate }}%</p>
            <p class="text-[8.5px] text-white/55">del periodo</p>
          </div>
          <div class="rounded-2xl bg-white/10 px-4 py-3 text-center backdrop-blur">
            <p class="text-[9px] uppercase tracking-[0.08em] text-white/55">Puesto</p>
            <p class="mt-1 text-[24px] font-bold leading-none">4°</p>
            <p class="text-[8.5px] text-white/55">de 32</p>
          </div>
          <div class="rounded-2xl bg-white/10 px-4 py-3 text-center backdrop-blur">
            <p class="text-[9px] uppercase tracking-[0.08em] text-white/55">Asignaturas</p>
            <p class="mt-1 text-[24px] font-bold leading-none">8</p>
            <p class="text-[8.5px] text-white/55">aprobadas</p>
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
              <p class="mt-1 text-xs text-on-surface-variant">Información registrada en la matrícula {{ institution.year }}.</p>
            </div>
            <BaseBadge tone="success" dot>Verificado</BaseBadge>
          </div>
          <div class="mt-4 grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2">
            <div v-for="row in personalRows" :key="row.label" class="flex items-start gap-2.5 border-b border-outline-variant/30 py-2.5 last:border-0">
              <AppIcon :name="row.icon" :size="17" class="mt-0.5 shrink-0 text-outline" />
              <div class="min-w-0">
                <p class="text-[9.5px] uppercase tracking-[0.04em] text-outline">{{ row.label }}</p>
                <p class="mt-0.5 truncate text-[11.5px] font-medium text-on-surface">{{ row.value }}</p>
              </div>
            </div>
          </div>
          <div class="mt-4 flex items-start gap-2 rounded-xl bg-surface-low/70 p-3">
            <AppIcon name="sticky_note_2" :size="16" class="mt-0.5 text-primary" />
            <div>
              <p class="text-[10px] font-semibold text-on-surface">Observaciones de coordinación</p>
              <p class="mt-0.5 text-[10.5px] leading-4 text-on-surface-variant">{{ profile.observations }}</p>
            </div>
          </div>
        </BaseCard>

        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Rendimiento académico</p>
              <p class="mt-1 text-xs text-on-surface-variant">Promedio por asignatura en el Periodo 1.</p>
            </div>
            <BaseButton variant="ghost" size="sm" to="/portal/calificaciones" trailing-icon="arrow_forward">Ver notas</BaseButton>
          </div>
          <div class="mt-4 space-y-3">
            <div v-for="subject in bestSubjects" :key="subject.id" class="flex items-center gap-3">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" :style="{ background: subject.softColor, color: subject.color }">
                <AppIcon :name="subject.icon" :size="17" />
              </span>
              <div class="min-w-0 flex-1">
                <div class="flex items-center justify-between gap-2">
                  <p class="truncate text-[11.5px] font-semibold text-on-surface">{{ subject.subject }}</p>
                  <span class="text-[11.5px] font-bold" :class="gradeTone(subject.average) === 'success' ? 'text-success' : 'text-primary'">{{ subject.average.toFixed(1) }}</span>
                </div>
                <div class="mt-1.5 flex items-center gap-2">
                  <ProgressBar :value="(subject.average / 5) * 100" :tone="subject.average >= 4.5 ? 'success' : 'primary'" height="h-1.5" />
                  <span class="w-9 text-right text-[8.5px] text-outline">{{ subject.teacher.split(' ')[0] }}</span>
                </div>
              </div>
            </div>
          </div>
          <div class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div class="rounded-xl bg-surface-low p-3 text-center">
              <p class="text-[9px] text-on-surface-variant">Mejor área</p>
              <p class="mt-1 text-[11.5px] font-semibold text-on-surface">{{ bestSubjects[0]?.subject }}</p>
            </div>
            <div class="rounded-xl bg-success-soft p-3 text-center">
              <p class="text-[9px] text-on-surface-variant">Aprobadas</p>
              <p class="mt-1 text-[13px] font-bold text-success">8 / 8</p>
            </div>
            <div class="rounded-xl bg-primary-soft p-3 text-center">
              <p class="text-[9px] text-on-surface-variant">Asistencia</p>
              <p class="mt-1 text-[13px] font-bold text-primary">{{ attendanceRate }}%</p>
            </div>
            <div class="rounded-xl bg-warning-soft p-3 text-center">
              <p class="text-[9px] text-on-surface-variant">Nivel</p>
              <p class="mt-1 text-[13px] font-bold text-warning">Superior</p>
            </div>
          </div>
        </BaseCard>

        <BaseCard padding="none">
          <div class="flex items-start justify-between gap-3 p-5 sm:px-6">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Asistencia reciente</p>
              <p class="mt-1 text-xs text-on-surface-variant">Últimos cinco registros del periodo.</p>
            </div>
            <BaseButton variant="ghost" size="sm" to="/portal/asistencia" trailing-icon="arrow_forward">Ver todo</BaseButton>
          </div>
          <div class="divide-y divide-outline-variant/40 border-t border-outline-variant/40">
            <div v-for="record in lastRecords" :key="record.date" class="flex items-center gap-3 px-5 py-3 sm:px-6">
              <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-low text-on-surface-variant">
                <AppIcon name="event" :size="16" />
              </span>
              <div class="min-w-0 flex-1">
                <p class="text-[11px] font-semibold text-on-surface">{{ formatDateNumeric(record.date) }}</p>
                <p class="truncate text-[9px] text-on-surface-variant">{{ record.note || 'Sin novedades' }}</p>
              </div>
              <BaseBadge :tone="attendanceTone(record.status) as 'success' | 'warning' | 'error' | 'info'" dot>{{ attendanceLabel(record.status) }}</BaseBadge>
            </div>
          </div>
        </BaseCard>
      </div>

      <div class="space-y-5 xl:col-span-4">
        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Acudiente</p>
              <p class="mt-1 text-xs text-on-surface-variant">Contacto principal</p>
            </div>
            <BaseBadge tone="secondary">Madre</BaseBadge>
          </div>
          <div class="mt-4 flex items-center gap-3 rounded-2xl bg-surface-low/70 p-3">
            <Avatar name="Paula Andrea Rojas" :size="42" />
            <div class="min-w-0">
              <p class="truncate text-[12px] font-semibold text-on-surface">Paula Andrea Rojas</p>
              <p class="text-[9.5px] text-on-surface-variant">Acudiente de Camila</p>
            </div>
          </div>
          <div class="mt-3 space-y-1">
            <div v-for="row in guardianRows.slice(1)" :key="row.label" class="flex items-start gap-2.5 border-b border-outline-variant/30 py-2 last:border-0">
              <AppIcon :name="row.icon" :size="15" class="mt-0.5 shrink-0 text-outline" />
              <div class="min-w-0">
                <p class="text-[9px] uppercase tracking-[0.04em] text-outline">{{ row.label }}</p>
                <p class="truncate text-[10.5px] font-medium text-on-surface">{{ row.value }}</p>
              </div>
            </div>
          </div>
          <div class="mt-3 flex items-center gap-2">
            <BaseButton variant="outline" size="sm" icon="call" block @click="showToast('Llamada simulada', 'En la versión final se iniciaría una llamada al acudiente.', 'info')">Llamar</BaseButton>
            <BaseButton variant="soft" size="sm" icon="mail" block to="/portal/mensajes">Escribir</BaseButton>
          </div>
        </BaseCard>

        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Salud y bienestar</p>
              <p class="mt-1 text-xs text-on-surface-variant">Datos de emergencia</p>
            </div>
            <AppIcon name="health_and_safety" :size="18" class="text-success" />
          </div>
          <div class="mt-3 space-y-1">
            <div v-for="row in health" :key="row.label" class="flex items-center justify-between gap-2 border-b border-outline-variant/30 py-2 last:border-0">
              <span class="flex items-center gap-2 text-[10px] text-on-surface-variant">
                <AppIcon :name="row.icon" :size="15" class="text-outline" />
                {{ row.label }}
              </span>
              <span class="text-[10.5px] font-semibold text-on-surface">{{ row.value }}</span>
            </div>
          </div>
          <div class="mt-3 flex items-start gap-2 rounded-xl bg-success-soft/50 p-3">
            <AppIcon name="verified_user" :size="15" class="mt-0.5 text-success" />
            <p class="text-[9.5px] leading-4 text-on-surface-variant">Autorización de atención médica vigente para el año escolar.</p>
          </div>
        </BaseCard>

        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Estado de cuenta</p>
              <p class="mt-1 text-xs text-on-surface-variant">Resumen de pagos</p>
            </div>
            <BaseButton variant="ghost" size="sm" icon="arrow_forward" square aria-label="Ver finanzas" to="/portal/finanzas" />
          </div>
          <div class="mt-4 flex items-end justify-between">
            <div>
              <p class="text-[9px] uppercase tracking-[0.06em] text-outline">Saldo pendiente</p>
              <p class="mt-1 text-[24px] font-bold leading-none tracking-[-0.02em] text-on-surface">{{ formatCOP(billing.pendingTotal) }}</p>
            </div>
            <BaseBadge :tone="billing.pendingTotal > 0 ? 'warning' : 'success'" dot>{{ billing.pendingTotal > 0 ? 'Por pagar' : 'Al día' }}</BaseBadge>
          </div>
          <div class="mt-3 rounded-xl bg-surface-low/70 px-3 py-2">
            <div class="flex items-center justify-between text-[10px]">
              <span class="text-on-surface-variant">Pagado en el periodo</span>
              <span class="font-semibold text-on-surface">{{ formatCOP(billing.paidTotal) }}</span>
            </div>
          </div>
          <BaseButton variant="outline" size="sm" block class="mt-3" icon="receipt_long" to="/portal/finanzas">Ver estado de cuenta</BaseButton>
        </BaseCard>

        <BaseCard padding="none">
          <div class="flex items-start justify-between gap-3 p-5 pb-3 sm:px-6">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Documentos</p>
              <p class="mt-1 text-xs text-on-surface-variant">Archivos de la estudiante</p>
            </div>
            <BaseBadge tone="neutral">{{ documents.length }}</BaseBadge>
          </div>
          <div class="space-y-1 px-3 pb-3">
            <button
              v-for="document in documents"
              :key="document.name"
              type="button"
              class="flex w-full items-center gap-2.5 rounded-xl p-2 text-left transition hover:bg-surface-low/70"
              @click="downloadDocument(document.name)"
            >
              <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" :class="document.tone">
                <AppIcon :name="document.icon" :size="16" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate text-[10.5px] font-semibold text-on-surface">{{ document.name }}</span>
                <span class="block text-[8.5px] text-on-surface-variant">{{ document.meta }}</span>
              </span>
              <AppIcon name="download" :size="16" class="shrink-0 text-outline" />
            </button>
          </div>
        </BaseCard>
      </div>
    </div>

    <BaseModal v-model="editOpen" title="Actualizar datos de la estudiante" description="Los cambios se reflejan solo en esta maqueta visual." size="lg">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label class="label">Nombre</label>
          <input :value="profile.firstName" class="input bg-surface-low/50" disabled />
        </div>
        <div>
          <label class="label">Apellidos</label>
          <input :value="profile.lastName" class="input bg-surface-low/50" disabled />
        </div>
        <div>
          <label class="label">Teléfono de la estudiante</label>
          <input v-model="form.phone" class="input" placeholder="+57 300 000 0000" />
        </div>
        <div>
          <label class="label">Correo institucional</label>
          <input v-model="form.email" type="email" class="input" />
        </div>
        <div class="sm:col-span-2">
          <label class="label">Dirección de residencia</label>
          <input v-model="form.address" class="input" />
        </div>
        <div>
          <label class="label">EPS</label>
          <select v-model="form.eps" class="select">
            <option>Sanitas</option>
            <option>Compensar</option>
            <option>Sura</option>
            <option>Nueva EPS</option>
          </select>
        </div>
        <div>
          <label class="label">Acudiente principal</label>
          <input v-model="form.guardian" class="input" />
        </div>
        <div>
          <label class="label">Teléfono del acudiente</label>
          <input v-model="form.guardianPhone" class="input" />
        </div>
        <div class="sm:col-span-2">
          <label class="label">Observaciones</label>
          <textarea v-model="form.observations" class="textarea" rows="2" />
        </div>
        <div class="sm:col-span-2 flex items-start gap-2 rounded-xl bg-info-soft/60 p-3">
          <AppIcon name="info" :size="16" class="mt-0.5 text-info" />
          <p class="text-[10.5px] leading-4 text-on-surface-variant">Los cambios se guardan de forma simulada en esta sesión. No se envían datos a ningún servidor.</p>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="editOpen = false">Cancelar</BaseButton>
        <BaseButton icon="save" :loading="saving" @click="saveProfile">Guardar cambios</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
