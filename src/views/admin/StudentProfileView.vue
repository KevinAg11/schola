<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useDemoStore } from '@/stores/demo'
import { attendanceHistory, invoices, subjectGrades } from '@/mocks/data'
import { attendanceLabel, attendanceTone, formatCOP, formatDateNumeric, gradeTone } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import Avatar from '@/components/ui/Avatar.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import AreaChart from '@/components/ui/AreaChart.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const route = useRoute()
const { state, updateStudent, showToast } = useDemoStore()

const student = computed(() => state.students.find((item) => item.id === route.params.id))
const fullName = computed(() => (student.value ? `${student.value.firstName} ${student.value.lastName}` : ''))
const tab = ref<'resumen' | 'academico' | 'asistencia' | 'finanzas' | 'documentos'>('resumen')
const editOpen = ref(false)

const tabs = [
  { id: 'resumen', label: 'Resumen' },
  { id: 'academico', label: 'Académico' },
  { id: 'asistencia', label: 'Asistencia' },
  { id: 'finanzas', label: 'Finanzas' },
  { id: 'documentos', label: 'Documentos' },
] as const

const studentInvoices = computed(() => invoices.filter((invoice) => invoice.student === fullName.value))
const attendanceSummary = computed(() => {
  const summary = { present: 0, absent: 0, late: 0, excused: 0 }
  attendanceHistory.forEach((record) => {
    summary[record.status]++
  })
  return summary
})
const attendanceRate = computed(() => Math.round(((attendanceSummary.value.present + attendanceSummary.value.late + attendanceSummary.value.excused) / attendanceHistory.length) * 100))

const editForm = reactive({
  status: student.value?.status || 'Activo',
  observations: student.value?.observations || '',
})

function openEdit() {
  if (!student.value) return
  editForm.status = student.value.status
  editForm.observations = student.value.observations
  editOpen.value = true
}

function saveEdit() {
  if (!student.value) return
  updateStudent(student.value.id, {
    status: editForm.status as typeof student.value.status,
    observations: editForm.observations,
  })
  editOpen.value = false
  showToast('Ficha actualizada', 'Los cambios se guardaron en la maqueta.', 'success')
}

function downloadDocument(name: string) {
  showToast('Documento simulado', `${name} se descargaría en la versión final.`, 'info')
}

function sendMessage() {
  showToast('Mensaje iniciado', `Se abrirá una conversación con el acudiente de ${student.value?.firstName}.`, 'info')
}
</script>

<template>
  <div v-if="student" class="page-container animate-fade-in">
    <PageHeader
      title="Perfil del estudiante"
      subtitle="Información académica, personal y de contacto en un solo lugar."
      :back-to="'/admin/estudiantes'"
      back-label="Volver a estudiantes"
    >
      <template #actions>
        <BaseButton variant="outline" icon="print" @click="downloadDocument('Ficha del estudiante')">Imprimir ficha</BaseButton>
        <BaseButton variant="outline" icon="edit" @click="openEdit">Editar ficha</BaseButton>
      </template>
    </PageHeader>

    <BaseCard padding="none" class="overflow-hidden">
      <div class="gradient-primary hero-pattern relative h-28 sm:h-32">
        <div class="pointer-events-none absolute -right-10 top-4 h-32 w-32 rounded-full border border-white/10" />
      </div>
      <div class="px-4 pb-5 sm:px-6">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div class="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div class="-mt-10 sm:-mt-12">
              <Avatar :name="fullName" :size="88" ring class="ring-4" />
            </div>
            <div class="min-w-0 pb-1">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-[22px] font-semibold leading-tight tracking-[-0.02em] text-on-surface">{{ fullName }}</h2>
                <BaseBadge :tone="student.status === 'Activo' ? 'success' : 'warning'" dot>{{ student.status }}</BaseBadge>
              </div>
              <p class="mt-1 text-[12px] text-on-surface-variant">
                {{ student.grade }}{{ student.section }} · {{ student.id }} · Matriculado desde {{ formatDateNumeric(student.joinDate) }}
              </p>
              <div class="mt-2 flex flex-wrap items-center gap-3 text-[10.5px] text-on-surface-variant">
                <span class="inline-flex items-center gap-1"><AppIcon name="mail" :size="13" /> {{ student.email }}</span>
                <span class="inline-flex items-center gap-1"><AppIcon name="call" :size="13" /> {{ student.phone }}</span>
              </div>
            </div>
          </div>
          <div class="flex flex-wrap gap-2 pb-1">
            <BaseButton variant="outline" icon="mail" size="sm" @click="sendMessage">Enviar mensaje</BaseButton>
            <BaseButton variant="soft" icon="description" size="sm" to="/admin/boletines">Ver boletín</BaseButton>
          </div>
        </div>

        <div class="mt-5 grid grid-cols-2 gap-3 border-t border-outline-variant/40 pt-4 sm:grid-cols-4">
          <div>
            <p class="text-[9.5px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">Promedio general</p>
            <p class="mt-1 text-xl font-bold text-on-surface">{{ student.average.toFixed(1) }} <span class="text-[10px] font-normal text-outline">/ 5.0</span></p>
          </div>
          <div>
            <p class="text-[9.5px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">Asistencia</p>
            <p class="mt-1 text-xl font-bold text-on-surface">{{ student.attendance }}%</p>
          </div>
          <div>
            <p class="text-[9.5px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">Acudiente</p>
            <p class="mt-1 truncate text-[12px] font-semibold text-on-surface">{{ student.guardian }}</p>
          </div>
          <div>
            <p class="text-[9.5px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">Nivel de seguimiento</p>
            <p class="mt-1">
              <BaseBadge :tone="student.risk === 'high' ? 'error' : student.risk === 'medium' ? 'warning' : 'success'" dot>
                {{ student.risk === 'high' ? 'Alto' : student.risk === 'medium' ? 'Medio' : 'Bajo' }}
              </BaseBadge>
            </p>
          </div>
        </div>
      </div>
    </BaseCard>

    <div class="mt-5 flex gap-1 overflow-x-auto rounded-xl border border-outline-variant/50 bg-white p-1 scrollbar-none">
      <button
        v-for="item in tabs"
        :key="item.id"
        type="button"
        class="shrink-0 rounded-lg px-3.5 py-2 text-[11.5px] font-semibold transition"
        :class="tab === item.id ? 'bg-primary-soft text-primary' : 'text-on-surface-variant hover:bg-surface-low'"
        @click="tab = item.id"
      >
        {{ item.label }}
      </button>
    </div>

    <!-- Resumen -->
    <div v-if="tab === 'resumen'" class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <div class="space-y-5 xl:col-span-8">
        <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
          <BaseCard padding="lg">
            <div class="flex items-center justify-between">
              <p class="text-[14px] font-semibold text-on-surface">Información personal</p>
              <AppIcon name="person" :size="18" class="text-outline" />
            </div>
            <dl class="mt-4 space-y-3 text-[11.5px]">
              <div class="flex justify-between gap-3"><dt class="text-on-surface-variant">Documento</dt><dd class="text-right font-medium text-on-surface">{{ student.document }}</dd></div>
              <div class="flex justify-between gap-3"><dt class="text-on-surface-variant">Fecha de nacimiento</dt><dd class="text-right font-medium text-on-surface">{{ formatDateNumeric(student.birthDate) }}</dd></div>
              <div class="flex justify-between gap-3"><dt class="text-on-surface-variant">Dirección</dt><dd class="max-w-[190px] text-right font-medium text-on-surface">{{ student.address }}</dd></div>
              <div class="flex justify-between gap-3"><dt class="text-on-surface-variant">EPS</dt><dd class="text-right font-medium text-on-surface">{{ student.eps }}</dd></div>
              <div class="flex justify-between gap-3"><dt class="text-on-surface-variant">Ingreso</dt><dd class="text-right font-medium text-on-surface">{{ formatDateNumeric(student.joinDate) }}</dd></div>
            </dl>
          </BaseCard>

          <BaseCard padding="lg">
            <div class="flex items-center justify-between">
              <p class="text-[14px] font-semibold text-on-surface">Acudiente principal</p>
              <AppIcon name="family_restroom" :size="18" class="text-outline" />
            </div>
            <div class="mt-4 flex items-center gap-3">
              <Avatar :name="student.guardian" :size="44" />
              <div class="min-w-0">
                <p class="truncate text-[12.5px] font-semibold text-on-surface">{{ student.guardian }}</p>
                <p class="text-[10.5px] text-on-surface-variant">Acudiente · contacto principal</p>
              </div>
            </div>
            <div class="mt-4 space-y-2 text-[11.5px]">
              <p class="flex items-center gap-2 text-on-surface-variant"><AppIcon name="call" :size="15" class="text-outline" /> {{ student.guardianPhone }}</p>
              <p class="flex items-center gap-2 text-on-surface-variant"><AppIcon name="mail" :size="15" class="text-outline" /> paula.rojas@correo.com</p>
            </div>
            <BaseButton variant="outline" size="sm" icon="mail" class="mt-4" block @click="sendMessage">Enviar mensaje al acudiente</BaseButton>
          </BaseCard>
        </div>

        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[14px] font-semibold text-on-surface">Rendimiento por asignatura</p>
              <p class="mt-1 text-xs text-on-surface-variant">Promedio acumulado del Periodo 1.</p>
            </div>
            <BaseBadge tone="success" icon="trending_up">Buen desempeño</BaseBadge>
          </div>
          <div class="mt-4 grid grid-cols-1 gap-x-6 gap-y-3.5 sm:grid-cols-2">
            <div v-for="subject in subjectGrades" :key="subject.id">
              <div class="flex items-center justify-between gap-2">
                <span class="flex items-center gap-1.5 text-[11px] font-medium text-on-surface">
                  <AppIcon :name="subject.icon" :size="15" :style="{ color: subject.color }" />
                  {{ subject.subject }}
                </span>
                <span class="text-[11px] font-bold" :class="gradeTone(subject.average) === 'success' ? 'text-success' : 'text-primary'">{{ subject.average.toFixed(1) }}</span>
              </div>
              <ProgressBar :value="(subject.average / 5) * 100" :tone="subject.average >= 4.5 ? 'success' : 'primary'" class="mt-1.5" />
            </div>
          </div>
        </BaseCard>
      </div>

      <div class="space-y-5 xl:col-span-4">
        <BaseCard padding="lg">
          <div class="flex items-start justify-between">
            <div>
              <p class="text-[14px] font-semibold text-on-surface">Evolución académica</p>
              <p class="mt-1 text-xs text-on-surface-variant">Últimos 5 cortes</p>
            </div>
            <BaseBadge tone="success">+0.3</BaseBadge>
          </div>
          <p class="mt-4 text-[30px] font-bold leading-none text-on-surface">{{ student.average.toFixed(1) }}</p>
          <p class="mt-1 text-[10.5px] text-on-surface-variant">Promedio actual · escala 1.0 – 5.0</p>
          <AreaChart :data="[4.1, 4.3, 4.2, 4.5, student.average]" :categories="['C1', 'C2', 'C3', 'C4', 'C5']" :height="150" color="#00563a" name="Promedio" :show-y-axis="false" />
        </BaseCard>

        <BaseCard padding="lg">
          <div class="flex items-center justify-between">
            <p class="text-[14px] font-semibold text-on-surface">Observaciones</p>
            <AppIcon name="sticky_note_2" :size="18" class="text-outline" />
          </div>
          <p class="mt-3 rounded-xl bg-warning-soft/40 p-3 text-[11px] leading-5 text-on-surface-variant">
            {{ student.observations }}
          </p>
          <button class="mt-3 inline-flex items-center gap-1 text-[10.5px] font-semibold text-primary hover:underline" @click="openEdit">
            Actualizar observación
            <AppIcon name="arrow_forward" :size="13" />
          </button>
        </BaseCard>

        <BaseCard padding="lg">
          <p class="text-[14px] font-semibold text-on-surface">Asistencia reciente</p>
          <p class="mt-1 text-xs text-on-surface-variant">{{ attendanceRate }}% de asistencia acumulada</p>
          <div class="mt-4 grid grid-cols-7 gap-1.5">
            <div
              v-for="record in attendanceHistory.slice(-14)"
              :key="record.date"
              class="flex aspect-square items-center justify-center rounded-lg text-[8.5px] font-bold"
              :class="{
                'bg-success-soft text-success': record.status === 'present',
                'bg-error-soft text-error': record.status === 'absent',
                'bg-warning-soft text-warning': record.status === 'late',
                'bg-secondary-soft text-secondary': record.status === 'excused',
              }"
              :title="`${formatDateNumeric(record.date)} · ${attendanceLabel(record.status)}`"
            >
              {{ record.date.slice(8, 10) }}
            </div>
          </div>
          <div class="mt-3 flex flex-wrap gap-2 text-[9px] text-on-surface-variant">
            <span class="flex items-center gap-1"><span class="h-1.5 w-1.5 rounded-full bg-success" /> Presente</span>
            <span class="flex items-center gap-1"><span class="h-1.5 w-1.5 rounded-full bg-error" /> Ausente</span>
            <span class="flex items-center gap-1"><span class="h-1.5 w-1.5 rounded-full bg-warning" /> Retardo</span>
          </div>
        </BaseCard>
      </div>
    </div>

    <!-- Académico -->
    <div v-else-if="tab === 'academico'" class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <BaseCard class="xl:col-span-8" padding="none">
        <div class="flex items-center justify-between gap-3 p-5 sm:px-6">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Calificaciones del Periodo 1</p>
            <p class="mt-1 text-xs text-on-surface-variant">Escala colombiana de 1.0 a 5.0.</p>
          </div>
          <BaseButton variant="outline" size="sm" icon="download" @click="downloadDocument('Boletín del Periodo 1')">Descargar</BaseButton>
        </div>
        <div class="overflow-x-auto">
          <table class="data-table">
            <thead><tr><th>Asignatura</th><th>Docente</th><th>P1</th><th>P2</th><th>P3</th><th>Promedio</th></tr></thead>
            <tbody>
              <tr v-for="subject in subjectGrades" :key="subject.id">
                <td>
                  <div class="flex items-center gap-2">
                    <span class="flex h-8 w-8 items-center justify-center rounded-lg" :style="{ background: subject.softColor, color: subject.color }"><AppIcon :name="subject.icon" :size="16" /></span>
                    <span class="text-[12px] font-semibold text-on-surface">{{ subject.subject }}</span>
                  </div>
                </td>
                <td class="text-[11.5px] text-on-surface-variant">{{ subject.teacher }}</td>
                <td class="text-[12px]">{{ subject.p1.toFixed(1) }}</td>
                <td class="text-[12px]">{{ subject.p2.toFixed(1) }}</td>
                <td class="text-[12px]">{{ subject.p3.toFixed(1) }}</td>
                <td><BaseBadge :tone="gradeTone(subject.average) === 'success' ? 'success' : 'primary'">{{ subject.average.toFixed(1) }}</BaseBadge></td>
              </tr>
            </tbody>
          </table>
        </div>
      </BaseCard>
      <div class="space-y-5 xl:col-span-4">
        <BaseCard padding="lg">
          <p class="text-[14px] font-semibold text-on-surface">Resumen del periodo</p>
          <div class="mt-4 space-y-3">
            <div class="flex items-center justify-between rounded-xl bg-success-soft/60 p-3"><span class="text-[11px] text-on-surface-variant">Asignaturas aprobadas</span><span class="font-bold text-success">8 / 8</span></div>
            <div class="flex items-center justify-between rounded-xl bg-primary-soft/50 p-3"><span class="text-[11px] text-on-surface-variant">Mejor promedio</span><span class="font-bold text-primary">5.0 · Arte</span></div>
            <div class="flex items-center justify-between rounded-xl bg-warning-soft/50 p-3"><span class="text-[11px] text-on-surface-variant">Área a fortalecer</span><span class="font-bold text-warning">Ciencias Sociales</span></div>
          </div>
        </BaseCard>
        <BaseCard padding="lg">
          <p class="text-[14px] font-semibold text-on-surface">Recomendación del docente</p>
          <p class="mt-3 text-[11px] leading-5 text-on-surface-variant">
            Camila demuestra constancia y una excelente actitud. Se recomienda mantener el hábito de estudio y participar en la feria de ciencia del 12 de marzo.
          </p>
          <div class="mt-3 flex items-center gap-2">
            <Avatar name="Carlos Mendoza" :size="28" />
            <div><p class="text-[10.5px] font-semibold text-on-surface">Carlos Mendoza</p><p class="text-[9px] text-on-surface-variant">Director de grupo</p></div>
          </div>
        </BaseCard>
      </div>
    </div>

    <!-- Asistencia -->
    <div v-else-if="tab === 'asistencia'" class="mt-5 space-y-5">
      <div class="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <BaseCard><p class="text-[10px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">Asistencia</p><p class="mt-2 text-2xl font-bold text-success">{{ attendanceRate }}%</p></BaseCard>
        <BaseCard><p class="text-[10px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">Presentes</p><p class="mt-2 text-2xl font-bold text-on-surface">{{ attendanceSummary.present }}</p></BaseCard>
        <BaseCard><p class="text-[10px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">Ausencias</p><p class="mt-2 text-2xl font-bold text-error">{{ attendanceSummary.absent }}</p></BaseCard>
        <BaseCard><p class="text-[10px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">Retardos</p><p class="mt-2 text-2xl font-bold text-warning">{{ attendanceSummary.late }}</p></BaseCard>
      </div>
      <BaseCard padding="none">
        <div class="p-5 sm:px-6"><p class="text-[15px] font-semibold text-on-surface">Registro de asistencia</p><p class="mt-1 text-xs text-on-surface-variant">Periodo 1 · marzo de 2026</p></div>
        <div class="overflow-x-auto">
          <table class="data-table">
            <thead><tr><th>Fecha</th><th>Estado</th><th>Observación</th></tr></thead>
            <tbody>
              <tr v-for="record in [...attendanceHistory].reverse()" :key="record.date">
                <td class="text-[11.5px] text-on-surface">{{ formatDateNumeric(record.date) }}</td>
                <td><BaseBadge :tone="attendanceTone(record.status) as 'success' | 'error' | 'warning' | 'secondary'" dot>{{ attendanceLabel(record.status) }}</BaseBadge></td>
                <td class="text-[11.5px] text-on-surface-variant">{{ record.note || 'Sin observaciones' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </BaseCard>
    </div>

    <!-- Finanzas -->
    <div v-else-if="tab === 'finanzas'" class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <BaseCard class="xl:col-span-8" padding="none">
        <div class="p-5 sm:px-6"><p class="text-[15px] font-semibold text-on-surface">Estado de cuenta</p><p class="mt-1 text-xs text-on-surface-variant">Movimientos recientes del estudiante.</p></div>
        <div v-if="studentInvoices.length" class="overflow-x-auto">
          <table class="data-table">
            <thead><tr><th>Concepto</th><th>Vencimiento</th><th>Valor</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              <tr v-for="invoice in studentInvoices" :key="invoice.id">
                <td class="text-[11.5px] font-medium text-on-surface">{{ invoice.concept }}</td>
                <td class="text-[11px] text-on-surface-variant">{{ formatDateNumeric(invoice.dueDate) }}</td>
                <td class="text-[11.5px] font-semibold">{{ formatCOP(invoice.amount) }}</td>
                <td><BaseBadge :tone="invoice.status === 'Pagada' ? 'success' : invoice.status === 'Vencida' ? 'error' : 'warning'" dot>{{ invoice.status }}</BaseBadge></td>
                <td class="text-right"><button class="text-[10.5px] font-semibold text-primary hover:underline" @click="downloadDocument('Comprobante de pago')">Ver</button></td>
              </tr>
            </tbody>
          </table>
        </div>
        <EmptyState v-else icon="receipt_long" title="Sin movimientos" description="No hay facturas registradas para este estudiante en la maqueta." />
      </BaseCard>
      <div class="space-y-5 xl:col-span-4">
        <BaseCard padding="lg" class="bg-gradient-to-br from-primary to-primary-container text-white">
          <p class="text-[10px] uppercase tracking-[0.1em] text-white/60">Saldo pendiente</p>
          <p class="mt-2 text-[26px] font-bold leading-none">{{ formatCOP(1250000) }}</p>
          <p class="mt-1 text-[10.5px] text-white/60">Pensión abril 2026 · vence el 5 de abril</p>
          <BaseButton class="mt-4 bg-white text-primary hover:bg-white/90" size="sm" icon="payments" @click="downloadDocument('Pago en línea')">Pagar en línea</BaseButton>
        </BaseCard>
        <BaseCard padding="lg">
          <p class="text-[14px] font-semibold text-on-surface">Resumen</p>
          <div class="mt-3 space-y-2 text-[11px]">
            <div class="flex justify-between"><span class="text-on-surface-variant">Pagado en 2026</span><span class="font-semibold text-on-surface">{{ formatCOP(2960000) }}</span></div>
            <div class="flex justify-between"><span class="text-on-surface-variant">Pendiente</span><span class="font-semibold text-warning">{{ formatCOP(1250000) }}</span></div>
            <div class="flex justify-between"><span class="text-on-surface-variant">Facturas</span><span class="font-semibold text-on-surface">3</span></div>
          </div>
        </BaseCard>
      </div>
    </div>

    <!-- Documentos -->
    <div v-else class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <BaseCard v-for="document in [
        { title: 'Boletín Periodo 1', detail: 'PDF · 2.4 MB', icon: 'description', color: 'bg-primary-soft text-primary', status: 'Disponible' },
        { title: 'Certificado de matrícula', detail: 'PDF · 1.1 MB', icon: 'verified', color: 'bg-success-soft text-success', status: 'Disponible' },
        { title: 'Ficha médica', detail: 'PDF · 860 KB', icon: 'medical_services', color: 'bg-warning-soft text-warning', status: 'Actualizado' },
        { title: 'Autorización de salida', detail: 'PDF · 420 KB', icon: 'shield', color: 'bg-secondary-soft text-secondary', status: 'Disponible' },
        { title: 'Constancia de estudio', detail: 'PDF · 380 KB', icon: 'school', color: 'bg-error-soft text-error', status: 'Disponible' },
        { title: 'RUT del acudiente', detail: 'PDF · 620 KB', icon: 'receipt_long', color: 'bg-surface-container text-on-surface-variant', status: 'Pendiente' },
      ]" :key="document.title" padding="lg" hover>
        <div class="flex items-start justify-between gap-3">
          <span class="flex h-10 w-10 items-center justify-center rounded-xl" :class="document.color"><AppIcon :name="document.icon" :size="19" /></span>
          <BaseBadge :tone="document.status === 'Pendiente' ? 'warning' : 'success'" dot>{{ document.status }}</BaseBadge>
        </div>
        <p class="mt-4 text-[13px] font-semibold text-on-surface">{{ document.title }}</p>
        <p class="mt-1 text-[10.5px] text-on-surface-variant">{{ document.detail }}</p>
        <button class="mt-4 inline-flex items-center gap-1 text-[10.5px] font-semibold text-primary hover:underline" @click="downloadDocument(document.title)">
          Descargar
          <AppIcon name="download" :size="13" />
        </button>
      </BaseCard>
    </div>

    <BaseModal v-model="editOpen" title="Editar ficha del estudiante" description="Actualiza el estado y las observaciones de seguimiento." size="md">
      <div class="space-y-4">
        <div>
          <label class="label" for="student-status">Estado</label>
          <select id="student-status" v-model="editForm.status" class="select">
            <option>Activo</option>
            <option>En observación</option>
            <option>Retirado</option>
          </select>
        </div>
        <div>
          <label class="label" for="student-observations">Observaciones</label>
          <textarea id="student-observations" v-model="editForm.observations" class="textarea" rows="4" />
        </div>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="editOpen = false">Cancelar</BaseButton>
        <BaseButton icon="save" @click="saveEdit">Guardar cambios</BaseButton>
      </template>
    </BaseModal>
  </div>

  <div v-else class="page-container">
    <PageHeader title="Estudiante no encontrado" :back-to="'/admin/estudiantes'" back-label="Volver a estudiantes" />
    <BaseCard>
      <EmptyState icon="person_search" title="No encontramos este estudiante" description="El identificador no coincide con un estudiante de la maqueta.">
        <BaseButton to="/admin/estudiantes" icon="groups">Ver todos los estudiantes</BaseButton>
      </EmptyState>
    </BaseCard>
  </div>
</template>
