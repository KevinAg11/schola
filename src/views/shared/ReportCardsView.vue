<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Student } from '@/types'
import { useDemoStore } from '@/stores/demo'
import {
  attendanceHistory,
  courses,
  currentStudent,
  institution,
  subjectGrades,
} from '@/mocks/data'
import { attendanceLabel, clamp, formatDateNumeric, gradeTone } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import StatCard from '@/components/ui/StatCard.vue'
import Avatar from '@/components/ui/Avatar.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'

const { state, showToast } = useDemoStore()

const isPortal = computed(() => state.role === 'portal')
const isTeacher = computed(() => state.role === 'teacher')

const pageTitle = computed(() => (isPortal.value ? 'Boletines de Camila' : 'Boletines'))
const pageSubtitle = computed(() =>
  isPortal.value
    ? 'Consulta el boletín del periodo, revisa las observaciones y descarga el documento.'
    : 'Genera, revisa y entrega los boletines del periodo a las familias.',
)

const periods = ['Periodo 1 · 2026', 'Periodo 2 · 2026', 'Periodo 3 · 2026', 'Periodo 4 · 2026']
const selectedPeriod = ref(periods[0])

const courseOptions = computed(() =>
  (isTeacher.value ? ['10°A', '10°B', '11°A'] : courses.map((course) => `${course.grade}${course.section}`)),
)
const selectedCourse = ref('10°A')
const search = ref('')

const courseStudents = computed(() => {
  const [grade, section] = selectedCourse.value.split('°')
  const query = search.value.trim().toLowerCase()
  return state.students
    .filter((student) => student.grade === `${grade}°` && student.section === section)
    .filter((student) => !query || `${student.firstName} ${student.lastName}`.toLowerCase().includes(query))
})

function subjectsFor(student: Student) {
  const offset = student.average - 4.7
  return subjectGrades.map((subject, index) => {
    const p1 = clamp(Number((subject.p1 + offset + ((index % 3) - 1) * 0.1).toFixed(1)))
    const p2 = clamp(Number((subject.p2 + offset + ((index % 2) - 0.5) * 0.1).toFixed(1)))
    const p3 = clamp(Number((subject.p3 + offset + ((index % 4) - 1.5) * 0.05).toFixed(1)))
    const average = Number(((p1 + p2 + p3) / 3).toFixed(1))
    return { ...subject, p1, p2, p3, average }
  })
}

function reportAverage(student: Student): number {
  const subjects = subjectsFor(student)
  return subjects.reduce((sum, subject) => sum + subject.average, 0) / subjects.length
}

function position(student: Student): number {
  const peers = state.students.filter((item) => item.grade === student.grade && item.section === student.section)
  const sorted = [...peers].sort((a, b) => b.average - a.average)
  return sorted.findIndex((item) => item.id === student.id) + 1
}

const reportOpen = ref(false)
const selectedStudent = ref<Student | null>(null)

function openReport(student: Student) {
  selectedStudent.value = student
  reportOpen.value = true
}

function downloadReport(name = 'Boletín Periodo 1') {
  showToast('Documento simulado', `${name} se descargaría en PDF en la versión final.`, 'info')
}

function printReport() {
  showToast('Impresión simulada', 'En la versión final se abriría el diálogo de impresión del boletín.', 'info')
}

const readyCount = computed(() => courseStudents.value.filter((student) => reportAverage(student) >= 3.5).length)
const pendingCount = computed(() => courseStudents.value.length - readyCount.value)

const portalSubjects = computed(() => subjectsFor(currentStudent))
const portalAverage = computed(() => reportAverage(currentStudent))
const portalPosition = computed(() => position(currentStudent))
const attendanceSummary = computed(() => {
  const summary = { present: 0, absent: 0, late: 0, excused: 0 }
  attendanceHistory.forEach((record) => {
    summary[record.status]++
  })
  return summary
})
const attendanceRate = computed(() =>
  Math.round(
    ((attendanceSummary.value.present + attendanceSummary.value.late + attendanceSummary.value.excused) /
      attendanceHistory.length) *
      100,
  ),
)
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader :title="pageTitle" :subtitle="pageSubtitle" :eyebrow="isPortal ? 'Periodo 1 · Año escolar 2026' : 'Documentos académicos'">
      <template #actions>
        <template v-if="isPortal">
          <BaseButton variant="outline" icon="print" @click="printReport">Imprimir</BaseButton>
          <BaseButton icon="download" @click="downloadReport('Boletín de Camila · Periodo 1')">Descargar PDF</BaseButton>
        </template>
        <template v-else>
          <BaseButton variant="outline" icon="download" @click="downloadReport('Consolidado de boletines')">Exportar lote</BaseButton>
          <BaseButton icon="print" @click="printReport">Imprimir seleccionados</BaseButton>
        </template>
      </template>
    </PageHeader>

    <!-- ============ PORTAL ============ -->
    <template v-if="isPortal">
      <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Promedio del periodo" :value="portalAverage.toFixed(1)" icon="grade" tone="primary" trend="+0.3" trend-label="vs. corte anterior" hint="/ 5.0" />
        <StatCard label="Puesto en el curso" :value="`${portalPosition}°`" icon="workspace_premium" tone="success" trend="de 32" trend-label="estudiantes" trend-direction="neutral" />
        <StatCard label="Asistencia" :value="`${attendanceRate}%`" icon="fact_check" tone="warning" trend="Sobre la meta" trend-label="95%" />
        <StatCard label="Asignaturas aprobadas" value="8 / 8" icon="verified" tone="secondary" trend="Todas" trend-label="aprobadas" />
      </div>

      <div class="mt-5 rounded-2xl border border-primary/15 bg-primary-soft/30 px-4 py-3">
        <p class="flex items-start gap-2 text-[11px] leading-5 text-on-surface-variant">
          <AppIcon name="campaign" :size="16" class="mt-0.5 text-primary" />
          <span><span class="font-semibold text-on-surface">Entrega de boletines:</span> 20 de marzo de 2026 a las 7:00 a. m. en la dirección de grupo. Recuerda confirmar tu asistencia.</span>
        </p>
      </div>

      <BaseCard class="mt-5 print-card" padding="none">
        <div class="border-b-2 border-primary px-6 py-5 sm:px-8">
          <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div class="flex items-center gap-3">
              <div class="gradient-primary flex h-12 w-12 items-center justify-center rounded-2xl text-white">
                <AppIcon name="school" :size="26" filled />
              </div>
              <div>
                <p class="font-display text-[21px] font-semibold leading-none text-on-surface">{{ institution.name }}</p>
                <p class="mt-1 text-[10px] uppercase tracking-[0.12em] text-on-surface-variant">Nit. 901.245.880-3 · {{ institution.address }}, {{ institution.city }}</p>
              </div>
            </div>
            <div class="sm:text-right">
              <p class="text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">Boletín académico</p>
              <p class="mt-1 text-[13px] font-semibold text-on-surface">{{ selectedPeriod }}</p>
              <p class="text-[10px] text-on-surface-variant">Emitido el 18 de marzo de 2026</p>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4 border-b border-outline-variant/50 px-6 py-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          <div>
            <p class="text-[9px] font-semibold uppercase tracking-[0.08em] text-outline">Estudiante</p>
            <p class="mt-1 text-[12.5px] font-semibold text-on-surface">{{ currentStudent.firstName }} {{ currentStudent.lastName }}</p>
          </div>
          <div>
            <p class="text-[9px] font-semibold uppercase tracking-[0.08em] text-outline">Documento</p>
            <p class="mt-1 text-[12px] text-on-surface">{{ currentStudent.document }}</p>
          </div>
          <div>
            <p class="text-[9px] font-semibold uppercase tracking-[0.08em] text-outline">Curso</p>
            <p class="mt-1 text-[12px] text-on-surface">{{ currentStudent.grade }}{{ currentStudent.section }} · Jornada mañana</p>
          </div>
          <div>
            <p class="text-[9px] font-semibold uppercase tracking-[0.08em] text-outline">Director de grupo</p>
            <p class="mt-1 text-[12px] text-on-surface">Carlos Mendoza</p>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr class="bg-surface-low">
                <th class="px-6 py-2.5 text-[9.5px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant sm:px-8">Asignatura</th>
                <th class="px-3 py-2.5 text-center text-[9.5px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">Docente</th>
                <th class="px-3 py-2.5 text-center text-[9.5px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">C1</th>
                <th class="px-3 py-2.5 text-center text-[9.5px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">C2</th>
                <th class="px-3 py-2.5 text-center text-[9.5px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">C3</th>
                <th class="px-3 py-2.5 text-center text-[9.5px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">Promedio</th>
                <th class="px-6 py-2.5 text-center text-[9.5px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant sm:px-8">Desempeño</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="subject in portalSubjects" :key="subject.id" class="border-b border-outline-variant/30">
                <td class="px-6 py-2.5 sm:px-8">
                  <div class="flex items-center gap-2">
                    <span class="flex h-7 w-7 items-center justify-center rounded-lg" :style="{ background: subject.softColor, color: subject.color }">
                      <AppIcon :name="subject.icon" :size="14" />
                    </span>
                    <span class="text-[11.5px] font-medium text-on-surface">{{ subject.subject }}</span>
                  </div>
                </td>
                <td class="px-3 py-2.5 text-center text-[10.5px] text-on-surface-variant">{{ subject.teacher }}</td>
                <td class="px-3 py-2.5 text-center text-[11.5px] text-on-surface">{{ subject.p1.toFixed(1) }}</td>
                <td class="px-3 py-2.5 text-center text-[11.5px] text-on-surface">{{ subject.p2.toFixed(1) }}</td>
                <td class="px-3 py-2.5 text-center text-[11.5px] text-on-surface">{{ subject.p3.toFixed(1) }}</td>
                <td class="px-3 py-2.5 text-center">
                  <span class="text-[12px] font-bold" :class="gradeTone(subject.average) === 'success' ? 'text-success' : gradeTone(subject.average) === 'warning' ? 'text-warning' : 'text-error'">{{ subject.average.toFixed(1) }}</span>
                </td>
                <td class="px-6 py-2.5 text-center sm:px-8">
                  <BaseBadge :tone="subject.average >= 4.5 ? 'success' : subject.average >= 3.5 ? 'primary' : 'error'">
                    {{ subject.average >= 4.5 ? 'Superior' : subject.average >= 3.5 ? 'Alto' : 'Bajo' }}
                  </BaseBadge>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="grid grid-cols-1 gap-5 px-6 py-5 sm:px-8 lg:grid-cols-3">
          <div class="space-y-3">
            <p class="text-[10px] font-semibold uppercase tracking-[0.08em] text-outline">Resumen del periodo</p>
            <div class="flex items-center justify-between rounded-xl bg-surface-low/70 px-3 py-2.5">
              <span class="text-[10.5px] text-on-surface-variant">Promedio general</span>
              <span class="text-[13px] font-bold text-primary">{{ portalAverage.toFixed(1) }}</span>
            </div>
            <div class="flex items-center justify-between rounded-xl bg-surface-low/70 px-3 py-2.5">
              <span class="text-[10.5px] text-on-surface-variant">Puesto en el curso</span>
              <span class="text-[13px] font-bold text-success">{{ portalPosition }}° de 32</span>
            </div>
            <div class="flex items-center justify-between rounded-xl bg-surface-low/70 px-3 py-2.5">
              <span class="text-[10.5px] text-on-surface-variant">Asistencia</span>
              <span class="text-[13px] font-bold text-on-surface">{{ attendanceRate }}%</span>
            </div>
          </div>

          <div class="space-y-3 lg:col-span-2">
            <p class="text-[10px] font-semibold uppercase tracking-[0.08em] text-outline">Observaciones del director de grupo</p>
            <p class="rounded-xl border border-outline-variant/50 p-3 text-[11px] leading-5 text-on-surface-variant">
              Camila evidencia un desempeño sobresaliente y una actitud positiva frente al aprendizaje. Mantiene hábitos de estudio constantes, participa activamente en clase y apoya a sus compañeros. Se recomienda continuar fortaleciendo la argumentación escrita y la participación en Ciencias Sociales.
            </p>
            <div class="flex items-start gap-2 rounded-xl bg-success-soft/50 p-3">
              <AppIcon name="verified" :size="16" class="mt-0.5 text-success" />
              <p class="text-[10.5px] leading-4 text-on-surface-variant">
                <span class="font-semibold text-on-surface">Concepto:</span> Desempeño superior. La estudiante cumple con los logros propuestos para el periodo.
              </p>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-6 border-t border-outline-variant/50 px-6 py-6 sm:grid-cols-2 sm:px-8">
          <div>
            <div class="h-10 border-b border-outline" />
            <p class="mt-2 text-[10.5px] font-semibold text-on-surface">Carlos Mendoza</p>
            <p class="text-[9.5px] text-on-surface-variant">Director de grupo · 10°A</p>
          </div>
          <div>
            <div class="h-10 border-b border-outline" />
            <p class="mt-2 text-[10.5px] font-semibold text-on-surface">Mariana Restrepo</p>
            <p class="text-[9.5px] text-on-surface-variant">Rectora · {{ institution.name }}</p>
          </div>
        </div>

        <div class="flex flex-col gap-2 border-t border-outline-variant/40 bg-surface-low/40 px-6 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p class="text-[9px] text-outline">Documento informativo de la maqueta visual. Escala de valoración: 1.0 – 5.0.</p>
          <p class="text-[9px] text-outline">Schola · Sistema escolar</p>
        </div>
      </BaseCard>

      <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <BaseCard v-for="period in [
          { label: 'Periodo 1', status: 'Actual', tone: 'primary', icon: 'description' },
          { label: 'Periodo 2', status: 'Pendiente', tone: 'neutral', icon: 'lock' },
          { label: 'Periodo 3', status: 'Pendiente', tone: 'neutral', icon: 'lock' },
          { label: 'Año 2025', status: 'Consultar', tone: 'success', icon: 'history' },
        ]" :key="period.label" padding="md" hover>
          <div class="flex items-center justify-between">
            <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-low text-on-surface-variant"><AppIcon :name="period.icon" :size="18" /></span>
            <BaseBadge :tone="period.tone as 'primary' | 'neutral' | 'success'" dot>{{ period.status }}</BaseBadge>
          </div>
          <p class="mt-3 text-[13px] font-semibold text-on-surface">Boletín {{ period.label }}</p>
          <button class="mt-2 inline-flex items-center gap-1 text-[10.5px] font-semibold text-primary hover:underline" @click="downloadReport(`Boletín ${period.label}`)">
            Descargar
            <AppIcon name="download" :size="13" />
          </button>
        </BaseCard>
      </div>
    </template>

    <!-- ============ ADMIN / DOCENTE ============ -->
    <template v-else>
      <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Boletines del periodo" value="842" icon="description" tone="primary" trend="72%" trend-label="listos para revisión" />
        <StatCard label="Firmados" value="608" icon="verified" tone="success" trend="72.2%" trend-label="del total" />
        <StatCard label="Pendientes" value="234" icon="pending_actions" tone="warning" trend="9 días" trend-label="para el cierre" trend-direction="neutral" />
        <StatCard label="Entregados a familias" value="0" icon="family_restroom" tone="secondary" trend="20 mar" trend-label="fecha de entrega" trend-direction="neutral" />
      </div>

      <BaseCard class="mt-5" padding="sm">
        <div class="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div class="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label class="label">Curso</label>
              <select v-model="selectedCourse" class="select h-10 text-xs">
                <option v-for="course in courseOptions" :key="course" :value="course">{{ course }}</option>
              </select>
            </div>
            <div>
              <label class="label">Periodo</label>
              <select v-model="selectedPeriod" class="select h-10 text-xs">
                <option v-for="period in periods" :key="period" :value="period">{{ period }}</option>
              </select>
            </div>
            <div>
              <label class="label">Buscar estudiante</label>
              <div class="relative">
                <AppIcon name="search" :size="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
                <input v-model="search" type="search" class="input h-10 pl-9 text-xs" placeholder="Nombre del estudiante..." />
              </div>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <BaseButton variant="outline" icon="download" @click="downloadReport('Consolidado del curso')">Exportar</BaseButton>
            <BaseButton icon="print" @click="printReport">Imprimir lote</BaseButton>
          </div>
        </div>
      </BaseCard>

      <div class="mt-4 flex flex-wrap items-center gap-2">
        <BaseBadge tone="success" dot>{{ readyCount }} con desempeño aprobado</BaseBadge>
        <BaseBadge tone="warning" dot>{{ pendingCount }} requieren revisión</BaseBadge>
        <BaseBadge tone="primary">{{ courseStudents.length }} estudiantes en {{ selectedCourse }}</BaseBadge>
      </div>

      <BaseCard class="mt-4" padding="none">
        <div v-if="courseStudents.length" class="overflow-x-auto">
          <table class="data-table">
            <thead>
              <tr>
                <th>Estudiante</th>
                <th>Curso</th>
                <th>Promedio</th>
                <th>Asistencia</th>
                <th>Puesto</th>
                <th>Estado</th>
                <th class="text-right">Boletín</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="student in courseStudents" :key="student.id">
                <td>
                  <div class="flex items-center gap-2.5">
                    <Avatar :name="`${student.firstName} ${student.lastName}`" :size="34" />
                    <div class="min-w-0">
                      <p class="truncate text-[12px] font-semibold text-on-surface">{{ student.firstName }} {{ student.lastName }}</p>
                      <p class="text-[9.5px] text-on-surface-variant">{{ student.id }}</p>
                    </div>
                  </div>
                </td>
                <td><span class="inline-flex rounded-lg bg-surface-low px-2 py-1 text-[10.5px] font-semibold text-on-surface">{{ student.grade }}{{ student.section }}</span></td>
                <td>
                  <span class="text-[12.5px] font-bold" :class="gradeTone(reportAverage(student)) === 'success' ? 'text-success' : gradeTone(reportAverage(student)) === 'warning' ? 'text-warning' : 'text-error'">{{ reportAverage(student).toFixed(1) }}</span>
                  <span class="text-[9.5px] text-outline"> / 5.0</span>
                </td>
                <td>
                  <div class="flex items-center gap-2">
                    <ProgressBar :value="student.attendance" :tone="student.attendance >= 92 ? 'success' : 'warning'" class="w-14" />
                    <span class="text-[10.5px] text-on-surface-variant">{{ student.attendance }}%</span>
                  </div>
                </td>
                <td class="text-[11.5px] text-on-surface-variant">{{ position(student) }}° de {{ state.students.filter((item) => item.grade === student.grade && item.section === student.section).length }}</td>
                <td>
                  <BaseBadge :tone="reportAverage(student) >= 4.5 ? 'success' : reportAverage(student) >= 3.5 ? 'primary' : 'error'" dot>
                    {{ reportAverage(student) >= 4.5 ? 'Superior' : reportAverage(student) >= 3.5 ? 'Aprobado' : 'En riesgo' }}
                  </BaseBadge>
                </td>
                <td>
                  <div class="flex items-center justify-end gap-1">
                    <BaseButton variant="ghost" size="sm" icon="visibility" square aria-label="Ver boletín" @click="openReport(student)" />
                    <BaseButton variant="ghost" size="sm" icon="download" square aria-label="Descargar boletín" @click="downloadReport(`Boletín de ${student.firstName} ${student.lastName}`)" />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <EmptyState v-else icon="search_off" title="Sin estudiantes" description="No hay estudiantes que coincidan con el curso o la búsqueda." />
        <div class="flex flex-col gap-2 border-t border-outline-variant/40 bg-surface-low/40 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p class="flex items-center gap-1.5 text-[10px] text-on-surface-variant">
            <AppIcon name="info" :size="14" class="text-outline" />
            La generación y firma de boletines es simulada en esta maqueta.
          </p>
          <BaseButton variant="outline" size="sm" icon="print" @click="printReport">Vista previa de impresión</BaseButton>
        </div>
      </BaseCard>
    </template>

    <!-- Modal boletín (admin/docente) -->
    <BaseModal v-model="reportOpen" :title="selectedStudent ? `Boletín · ${selectedStudent.firstName} ${selectedStudent.lastName}` : 'Boletín'" description="Vista previa del documento del periodo." size="xl">
      <div v-if="selectedStudent" class="space-y-5">
        <div class="flex flex-col gap-3 rounded-2xl border border-outline-variant/50 bg-surface-low/40 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex items-center gap-3">
            <div class="gradient-primary flex h-11 w-11 items-center justify-center rounded-xl text-white">
              <AppIcon name="school" :size="22" filled />
            </div>
            <div>
              <p class="font-display text-[16px] font-semibold leading-none text-on-surface">{{ institution.name }}</p>
              <p class="mt-1 text-[9.5px] uppercase tracking-[0.1em] text-on-surface-variant">Boletín académico · {{ selectedPeriod }}</p>
            </div>
          </div>
          <BaseBadge :tone="reportAverage(selectedStudent) >= 3.5 ? 'success' : 'error'" dot>
            {{ reportAverage(selectedStudent) >= 3.5 ? 'Aprobado' : 'En riesgo' }}
          </BaseBadge>
        </div>

        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div><p class="text-[9px] uppercase tracking-[0.08em] text-outline">Estudiante</p><p class="mt-1 text-[11.5px] font-semibold text-on-surface">{{ selectedStudent.firstName }} {{ selectedStudent.lastName }}</p></div>
          <div><p class="text-[9px] uppercase tracking-[0.08em] text-outline">Curso</p><p class="mt-1 text-[11.5px] text-on-surface">{{ selectedStudent.grade }}{{ selectedStudent.section }}</p></div>
          <div><p class="text-[9px] uppercase tracking-[0.08em] text-outline">Promedio</p><p class="mt-1 text-[11.5px] font-bold text-primary">{{ reportAverage(selectedStudent).toFixed(1) }}</p></div>
          <div><p class="text-[9px] uppercase tracking-[0.08em] text-outline">Puesto</p><p class="mt-1 text-[11.5px] text-on-surface">{{ position(selectedStudent) }}°</p></div>
        </div>

        <div class="overflow-x-auto rounded-xl border border-outline-variant/50">
          <table class="w-full min-w-[560px] text-left">
            <thead class="bg-surface-low">
              <tr>
                <th class="px-4 py-2 text-[9.5px] font-semibold uppercase tracking-[0.06em] text-on-surface-variant">Asignatura</th>
                <th class="px-3 py-2 text-center text-[9.5px] font-semibold uppercase tracking-[0.06em] text-on-surface-variant">C1</th>
                <th class="px-3 py-2 text-center text-[9.5px] font-semibold uppercase tracking-[0.06em] text-on-surface-variant">C2</th>
                <th class="px-3 py-2 text-center text-[9.5px] font-semibold uppercase tracking-[0.06em] text-on-surface-variant">C3</th>
                <th class="px-4 py-2 text-center text-[9.5px] font-semibold uppercase tracking-[0.06em] text-on-surface-variant">Promedio</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="subject in subjectsFor(selectedStudent)" :key="subject.id" class="border-t border-outline-variant/30">
                <td class="px-4 py-2 text-[11px] font-medium text-on-surface">{{ subject.subject }}</td>
                <td class="px-3 py-2 text-center text-[11px]">{{ subject.p1.toFixed(1) }}</td>
                <td class="px-3 py-2 text-center text-[11px]">{{ subject.p2.toFixed(1) }}</td>
                <td class="px-3 py-2 text-center text-[11px]">{{ subject.p3.toFixed(1) }}</td>
                <td class="px-4 py-2 text-center text-[11.5px] font-bold" :class="gradeTone(subject.average) === 'success' ? 'text-success' : gradeTone(subject.average) === 'warning' ? 'text-warning' : 'text-error'">{{ subject.average.toFixed(1) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="rounded-xl bg-surface-low/60 p-4">
          <p class="text-[10px] font-semibold uppercase tracking-[0.08em] text-outline">Observaciones</p>
          <p class="mt-1.5 text-[11px] leading-5 text-on-surface-variant">{{ selectedStudent.observations }}</p>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div><div class="h-8 border-b border-outline" /><p class="mt-1.5 text-[10px] font-semibold text-on-surface">Carlos Mendoza</p><p class="text-[9px] text-on-surface-variant">Director de grupo</p></div>
          <div><div class="h-8 border-b border-outline" /><p class="mt-1.5 text-[10px] font-semibold text-on-surface">Mariana Restrepo</p><p class="text-[9px] text-on-surface-variant">Rectora</p></div>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="reportOpen = false">Cerrar</BaseButton>
        <BaseButton variant="outline" icon="download" @click="downloadReport(`Boletín de ${selectedStudent?.firstName ?? ''}`)">Descargar</BaseButton>
        <BaseButton icon="print" @click="printReport">Imprimir</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
