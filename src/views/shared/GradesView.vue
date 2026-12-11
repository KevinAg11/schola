<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { GradeRow } from '@/types'
import { useDemoStore } from '@/stores/demo'
import {
  courses,
  currentStudent,
  gradeDistribution,
  gradeRows,
  subjectGrades,
} from '@/mocks/data'
import { formatCOP, gradeTone } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import StatCard from '@/components/ui/StatCard.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import Avatar from '@/components/ui/Avatar.vue'
import BarChart from '@/components/ui/BarChart.vue'
import AreaChart from '@/components/ui/AreaChart.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { state, showToast } = useDemoStore()

const isAdmin = computed(() => state.role === 'admin')
const isTeacher = computed(() => state.role === 'teacher')
const isPortal = computed(() => state.role === 'portal')

const pageTitle = computed(() => (isTeacher.value ? 'Calificaciones' : isPortal.value ? 'Calificaciones de Camila' : 'Gestión de calificaciones'))
const pageSubtitle = computed(() => {
  if (isTeacher.value) return 'Registra y actualiza las notas de tus cursos con la escala colombiana de 1.0 a 5.0.'
  if (isPortal.value) return 'Consulta el detalle de las notas por asignatura y el avance del periodo académico.'
  return 'Supervisa el desempeño académico por curso, asignatura y periodo.'
})
const pageEyebrow = computed(() => (isPortal.value ? 'Periodo 1 · 2026' : 'Escala 1.0 – 5.0'))

/* ---------------- Docente ---------------- */
const teacherCourses = ['10°A', '10°B', '11°A']
const teacherSubjects = ['Matemáticas', 'Física', 'Geometría']
const selectedCourse = ref('10°A')
const selectedSubject = ref('Matemáticas')
const saving = ref(false)

const courseStudents = computed(() => {
  const [grade, section] = selectedCourse.value.split('°')
  return state.students.filter((student) => student.grade === `${grade}°` && student.section === section)
})

const noteValues = reactive<Record<string, [string, string, string]>>({})

function seedNotes() {
  state.students.forEach((student, index) => {
    const base = gradeRows.find((row) => row.studentId === student.id)?.notes
    const fallback = [3.8 + (index % 9) / 10, 3.9 + (index % 7) / 10, 4.0 + (index % 5) / 10]
    const values: [string, string, string] = [0, 1, 2].map((position) => {
      const value = base ? base[position] : fallback[position]
      return value === null || value === undefined ? '' : value.toFixed(1)
    }) as [string, string, string]
    noteValues[student.id] = values
  })
}
seedNotes()

function rowAverage(id: string): number | null {
  const values = noteValues[id] ?? ['', '', '']
  const valid = values.map((value) => Number(value)).filter((value) => value > 0)
  if (!valid.length) return null
  return Math.round((valid.reduce((sum, value) => sum + value, 0) / valid.length) * 10) / 10
}

const courseAverage = computed(() => {
  const averages = courseStudents.value
    .map((student) => rowAverage(student.id))
    .filter((value): value is number => value !== null)
  if (!averages.length) return 0
  return averages.reduce((sum, value) => sum + value, 0) / averages.length
})

const approved = computed(() => courseStudents.value.filter((student) => (rowAverage(student.id) ?? 0) >= 3.5).length)
const atRisk = computed(() => courseStudents.value.filter((student) => (rowAverage(student.id) ?? 5) < 3.5).length)

function saveGrades() {
  saving.value = true
  window.setTimeout(() => {
    saving.value = false
    showToast('Notas guardadas', `Se registraron las calificaciones de ${selectedSubject.value} · ${selectedCourse.value}.`, 'success')
  }, 600)
}

function exportGrades() {
  showToast('Planilla exportada', 'La exportación a Excel estará disponible en la versión final.', 'info')
}

/* ---------------- Administrador ---------------- */
const adminChart = {
  categories: courses.map((course) => `${course.grade}${course.section}`),
  data: courses.map((course) => course.average),
}
const periodFilter = ref('Periodo 1')

/* ---------------- Portal ---------------- */
const portalStudent = currentStudent
const portalAverage = computed(
  () => subjectGrades.reduce((sum, subject) => sum + subject.average, 0) / subjectGrades.length,
)
const bestSubject = computed(() => [...subjectGrades].sort((a, b) => b.average - a.average)[0])
const growthSubject = computed(() => [...subjectGrades].sort((a, b) => b.p3 - b.p1 - (a.p3 - a.p1))[0])
const trendData = [4.3, 4.5, 4.4, 4.6, Number(portalAverage.value.toFixed(1))]
const selectedSubjectDetail = ref<(typeof subjectGrades)[number] | null>(null)
const detailOpen = ref(false)

function openSubject(subject: (typeof subjectGrades)[number]) {
  selectedSubjectDetail.value = subject
  detailOpen.value = true
}

/* ---------------- Modal de registro (admin) ---------------- */
const newGradeOpen = ref(false)
const gradeForm = reactive({ course: '10°A', subject: 'Matemáticas', activity: '', weight: 20 })
const allCourses = computed(() => courses.map((course) => `${course.grade}${course.section}`))

function saveActivity() {
  if (!gradeForm.activity.trim()) {
    showToast('Falta el nombre de la actividad', 'Escribe un nombre para continuar.', 'warning')
    return
  }
  newGradeOpen.value = false
  showToast('Actividad creada', `${gradeForm.activity} se agregó a la planilla de ${gradeForm.course}.`, 'success')
  gradeForm.activity = ''
}

// Referencia usada para tipar la tabla de ejemplo.
const sampleRows: GradeRow[] = gradeRows
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader :title="pageTitle" :subtitle="pageSubtitle" :eyebrow="pageEyebrow">
      <template #actions>
        <template v-if="isTeacher">
          <BaseButton variant="outline" icon="download" @click="exportGrades">Exportar planilla</BaseButton>
          <BaseButton icon="save" :loading="saving" @click="saveGrades">Guardar notas</BaseButton>
        </template>
        <template v-else-if="isAdmin">
          <BaseButton variant="outline" icon="download" @click="exportGrades">Exportar</BaseButton>
          <BaseButton icon="add" @click="newGradeOpen = true">Nueva actividad</BaseButton>
        </template>
        <template v-else>
          <BaseButton variant="outline" icon="print" @click="showToast('Impresión simulada', 'En la versión final se generaría el PDF del periodo.', 'info')">Imprimir</BaseButton>
          <BaseButton icon="description" to="/portal/boletines">Ver boletín</BaseButton>
        </template>
      </template>
    </PageHeader>

    <!-- ================= DOCENTE ================= -->
    <template v-if="isTeacher">
      <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Promedio del curso" :value="courseAverage.toFixed(1)" icon="grade" tone="primary" trend="+0.2" trend-label="vs. corte anterior" />
        <StatCard label="Estudiantes aprobados" :value="`${approved} / ${courseStudents.length}`" icon="check_circle" tone="success" trend="92%" trend-label="del grupo" />
        <StatCard label="En riesgo" :value="String(atRisk)" icon="warning" tone="error" trend="Plan de refuerzo" trend-direction="neutral" trend-label="" />
        <StatCard label="Avance del periodo" value="72%" icon="trending_up" tone="warning" trend="9 días" trend-label="para el cierre" trend-direction="neutral" />
      </div>

      <BaseCard class="mt-5" padding="sm">
        <div class="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div class="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label class="label">Curso</label>
              <select v-model="selectedCourse" class="select h-10 text-xs">
                <option v-for="course in teacherCourses" :key="course" :value="course">{{ course }}</option>
              </select>
            </div>
            <div>
              <label class="label">Asignatura</label>
              <select v-model="selectedSubject" class="select h-10 text-xs">
                <option v-for="subject in teacherSubjects" :key="subject" :value="subject">{{ subject }}</option>
              </select>
            </div>
            <div>
              <label class="label">Periodo</label>
              <select class="select h-10 text-xs">
                <option>Periodo 1 · 2026</option>
                <option>Periodo 2 · 2026</option>
              </select>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <BaseButton variant="outline" icon="history" @click="showToast('Historial de notas', 'Consulta de periodos anteriores simulada.', 'info')">Historial</BaseButton>
            <BaseButton icon="save" :loading="saving" @click="saveGrades">Guardar</BaseButton>
          </div>
        </div>
      </BaseCard>

      <BaseCard class="mt-5" padding="none">
        <div class="flex flex-col gap-2 border-b border-outline-variant/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">{{ selectedSubject }} · {{ selectedCourse }}</p>
            <p class="mt-1 text-xs text-on-surface-variant">Registra las notas de los tres cortes del periodo.</p>
          </div>
          <div class="flex items-center gap-2 text-[10.5px] text-on-surface-variant">
            <BaseBadge tone="primary">{{ courseStudents.length }} estudiantes</BaseBadge>
            <BaseBadge :tone="courseAverage >= 4 ? 'success' : 'warning'">Promedio {{ courseAverage.toFixed(1) }}</BaseBadge>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="data-table">
            <thead>
              <tr>
                <th class="w-10">Nº</th>
                <th>Estudiante</th>
                <th>Corte 1</th>
                <th>Corte 2</th>
                <th>Corte 3</th>
                <th>Promedio</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(student, index) in courseStudents" :key="student.id">
                <td class="text-[11px] text-outline">{{ String(index + 1).padStart(2, '0') }}</td>
                <td>
                  <div class="flex items-center gap-2.5">
                    <Avatar :name="`${student.firstName} ${student.lastName}`" :size="34" />
                    <div class="min-w-0">
                      <p class="truncate text-[12px] font-semibold text-on-surface">{{ student.firstName }} {{ student.lastName }}</p>
                      <p class="text-[9.5px] text-on-surface-variant">{{ student.id }}</p>
                    </div>
                  </div>
                </td>
                <td v-for="position in 3" :key="position">
                  <input
                    v-model="noteValues[student.id][position - 1]"
                    type="number"
                    min="1"
                    max="5"
                    step="0.1"
                    class="h-9 w-[72px] rounded-lg border border-outline-variant/70 bg-white px-2 text-center text-[12px] font-semibold text-on-surface outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                    :aria-label="`Nota corte ${position} de ${student.firstName}`"
                  />
                </td>
                <td>
                  <span class="text-[13px] font-bold" :class="gradeTone(rowAverage(student.id)) === 'success' ? 'text-success' : gradeTone(rowAverage(student.id)) === 'warning' ? 'text-warning' : gradeTone(rowAverage(student.id)) === 'error' ? 'text-error' : 'text-primary'">
                    {{ rowAverage(student.id)?.toFixed(1) ?? '—' }}
                  </span>
                  <span class="text-[9.5px] text-outline"> / 5.0</span>
                </td>
                <td>
                  <BaseBadge :tone="(rowAverage(student.id) ?? 0) >= 3.5 ? 'success' : 'error'" dot>
                    {{ (rowAverage(student.id) ?? 0) >= 3.5 ? 'Aprobado' : 'En riesgo' }}
                  </BaseBadge>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex flex-col gap-3 border-t border-outline-variant/40 bg-surface-low/40 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p class="flex items-center gap-1.5 text-[10px] text-on-surface-variant">
            <AppIcon name="info" :size="14" class="text-outline" />
            Los cambios se guardan de forma simulada en esta maqueta.
          </p>
          <BaseButton icon="save" size="sm" :loading="saving" @click="saveGrades">Guardar calificaciones</BaseButton>
        </div>
      </BaseCard>
    </template>

    <!-- ================= ADMINISTRADOR ================= -->
    <template v-else-if="isAdmin">
      <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Promedio institucional" value="4.2" icon="grade" tone="primary" trend="+0.2" trend-label="vs. periodo anterior" hint="/ 5.0" />
        <StatCard label="Estudiantes aprobados" value="793" icon="check_circle" tone="success" trend="94.2%" trend-label="del total" />
        <StatCard label="En riesgo académico" value="18" icon="warning" tone="error" trend="6 críticos" trend-label="" trend-direction="neutral" />
        <StatCard label="Notas registradas" value="86%" icon="fact_check" tone="warning" trend="+12%" trend-label="esta semana" />
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
        <BaseCard class="xl:col-span-7" padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Promedio por curso</p>
              <p class="mt-1 text-xs text-on-surface-variant">Comparativo del periodo actual.</p>
            </div>
            <select v-model="periodFilter" class="select h-9 w-auto text-[11px]">
              <option>Periodo 1</option>
              <option>Periodo 2</option>
              <option>Acumulado</option>
            </select>
          </div>
          <div class="mt-3">
            <BarChart :categories="adminChart.categories" :series="[{ name: 'Promedio', data: adminChart.data }]" :colors="['#3755c3']" :height="250" :formatter="(value: number) => value.toFixed(1)" />
          </div>
        </BaseCard>

        <BaseCard class="xl:col-span-5" padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Distribución de notas</p>
              <p class="mt-1 text-xs text-on-surface-variant">Escala 1.0 – 5.0 · 842 estudiantes</p>
            </div>
            <BaseBadge tone="primary">Periodo 1</BaseBadge>
          </div>
          <div class="mt-3">
            <BarChart :categories="gradeDistribution.labels" :series="[{ name: 'Estudiantes', data: gradeDistribution.data }]" :colors="gradeDistribution.colors" :height="250" distributed horizontal />
          </div>
        </BaseCard>
      </div>

      <BaseCard class="mt-5" padding="none">
        <div class="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Resumen por curso</p>
            <p class="mt-1 text-xs text-on-surface-variant">Estado de la planilla y promedio de cada grupo.</p>
          </div>
          <BaseButton variant="outline" icon="download" size="sm" @click="exportGrades">Exportar consolidado</BaseButton>
        </div>
        <div class="overflow-x-auto">
          <table class="data-table">
            <thead>
              <tr>
                <th>Curso</th>
                <th>Director de grupo</th>
                <th>Estudiantes</th>
                <th>Promedio</th>
                <th>Asistencia</th>
                <th>Avance de notas</th>
                <th class="text-right">Detalle</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="course in courses" :key="course.id">
                <td>
                  <span class="inline-flex rounded-lg bg-surface-low px-2 py-1 text-[11.5px] font-semibold text-on-surface">{{ course.grade }}{{ course.section }}</span>
                </td>
                <td class="text-[11.5px] text-on-surface-variant">{{ course.director }}</td>
                <td class="text-[11.5px] font-medium text-on-surface">{{ course.students }}</td>
                <td>
                  <span class="text-[12.5px] font-bold" :class="course.average >= 4 ? 'text-success' : 'text-warning'">{{ course.average.toFixed(1) }}</span>
                  <span class="text-[9.5px] text-outline"> / 5.0</span>
                </td>
                <td class="text-[11.5px] text-on-surface-variant">{{ course.attendance }}%</td>
                <td>
                  <div class="flex items-center gap-2">
                    <ProgressBar :value="course.progress" :tone="course.progress >= 70 ? 'success' : 'primary'" class="w-20" />
                    <span class="text-[10.5px] font-medium text-on-surface-variant">{{ course.progress }}%</span>
                  </div>
                </td>
                <td class="text-right">
                  <BaseButton variant="ghost" size="sm" icon="arrow_forward" square aria-label="Ver curso" @click="showToast(`Curso ${course.grade}${course.section}`, 'Detalle del curso simulado en la maqueta.', 'info')" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </BaseCard>

      <BaseCard class="mt-5" padding="lg">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Planillas con notas pendientes</p>
            <p class="mt-1 text-xs text-on-surface-variant">Docentes que aún no completan el registro del periodo.</p>
          </div>
          <BaseBadge tone="warning" dot>{{ sampleRows.length }} referencias</BaseBadge>
        </div>
        <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <div v-for="row in sampleRows.slice(0, 6)" :key="row.id" class="flex items-center gap-3 rounded-xl border border-outline-variant/50 p-3">
            <Avatar :name="row.name" :size="36" />
            <div class="min-w-0 flex-1">
              <p class="truncate text-[11.5px] font-semibold text-on-surface">{{ row.name }}</p>
              <p class="mt-0.5 text-[9.5px] text-on-surface-variant">Promedio {{ row.average?.toFixed(1) ?? '—' }} · {{ row.notes.filter((note) => note !== null).length }}/3 cortes</p>
            </div>
            <BaseBadge :tone="row.notes.some((note) => note === null) ? 'warning' : 'success'" dot>
              {{ row.notes.some((note) => note === null) ? 'Pendiente' : 'Completa' }}
            </BaseBadge>
          </div>
        </div>
      </BaseCard>
    </template>

    <!-- ================= PORTAL FAMILIAR ================= -->
    <template v-else>
      <div class="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <BaseCard class="gradient-primary relative overflow-hidden text-white xl:col-span-7" padding="lg">
          <div class="hero-pattern absolute inset-0 opacity-50" />
          <div class="relative">
            <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div class="flex items-center gap-3">
                <Avatar :name="`${portalStudent.firstName} ${portalStudent.lastName}`" :size="52" ring />
                <div>
                  <p class="text-[10px] uppercase tracking-[0.12em] text-white/60">Boletín académico</p>
                  <p class="mt-1 text-[17px] font-semibold">{{ portalStudent.firstName }} {{ portalStudent.lastName }}</p>
                  <p class="text-[11px] text-white/70">{{ portalStudent.grade }}{{ portalStudent.section }} · Periodo 1 · 2026</p>
                </div>
              </div>
              <div class="rounded-2xl bg-white/10 px-4 py-3 text-center backdrop-blur">
                <p class="text-[9px] uppercase tracking-[0.1em] text-white/60">Promedio</p>
                <p class="mt-1 text-[30px] font-bold leading-none">{{ portalAverage.toFixed(1) }}</p>
                <p class="text-[9px] text-white/60">de 5.0</p>
              </div>
            </div>
            <div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div v-for="item in [
                { label: 'Mejor área', value: bestSubject.subject },
                { label: 'Asistencia', value: `${portalStudent.attendance}%` },
                { label: 'Asignaturas', value: `${subjectGrades.length} aprobadas` },
                { label: 'Desempeño', value: 'Superior' },
              ]" :key="item.label">
                <p class="text-[9px] uppercase tracking-[0.08em] text-white/55">{{ item.label }}</p>
                <p class="mt-1 truncate text-[12px] font-semibold">{{ item.value }}</p>
              </div>
            </div>
          </div>
        </BaseCard>

        <BaseCard class="xl:col-span-5" padding="lg">
          <div class="flex items-start justify-between">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Evolución del promedio</p>
              <p class="mt-1 text-xs text-on-surface-variant">Últimos cinco cortes</p>
            </div>
            <BaseBadge tone="success" icon="trending_up">+0.3</BaseBadge>
          </div>
          <p class="mt-4 text-[30px] font-bold leading-none text-on-surface">{{ portalAverage.toFixed(1) }}</p>
          <p class="mt-1 text-[10.5px] text-on-surface-variant">Promedio actual · escala 1.0 – 5.0</p>
          <AreaChart :data="trendData" :categories="['C1', 'C2', 'C3', 'C4', 'C5']" :height="165" color="#00563a" name="Promedio" :show-y-axis="false" :formatter="(value: number) => value.toFixed(1)" />
        </BaseCard>
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
        <BaseCard class="xl:col-span-8" padding="none">
          <div class="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Notas por asignatura</p>
              <p class="mt-1 text-xs text-on-surface-variant">Detalle de los tres cortes del Periodo 1.</p>
            </div>
            <BaseBadge tone="success" dot>8 de 8 aprobadas</BaseBadge>
          </div>
          <div class="overflow-x-auto">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Asignatura</th>
                  <th>Docente</th>
                  <th>C1</th>
                  <th>C2</th>
                  <th>C3</th>
                  <th>Promedio</th>
                  <th class="text-right">Detalle</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="subject in subjectGrades" :key="subject.id">
                  <td>
                    <div class="flex items-center gap-2">
                      <span class="flex h-8 w-8 items-center justify-center rounded-lg" :style="{ background: subject.softColor, color: subject.color }">
                        <AppIcon :name="subject.icon" :size="16" />
                      </span>
                      <span class="text-[12px] font-semibold text-on-surface">{{ subject.subject }}</span>
                    </div>
                  </td>
                  <td class="text-[11.5px] text-on-surface-variant">{{ subject.teacher }}</td>
                  <td class="text-[12px]">{{ subject.p1.toFixed(1) }}</td>
                  <td class="text-[12px]">{{ subject.p2.toFixed(1) }}</td>
                  <td class="text-[12px]">{{ subject.p3.toFixed(1) }}</td>
                  <td>
                    <span class="text-[12.5px] font-bold" :class="gradeTone(subject.average) === 'success' ? 'text-success' : 'text-primary'">{{ subject.average.toFixed(1) }}</span>
                  </td>
                  <td class="text-right">
                    <BaseButton variant="ghost" size="sm" icon="visibility" square aria-label="Ver detalle" @click="openSubject(subject)" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </BaseCard>

        <div class="space-y-5 xl:col-span-4">
          <BaseCard padding="lg">
            <div class="flex items-center justify-between">
              <p class="text-[15px] font-semibold text-on-surface">Logros del periodo</p>
              <AppIcon name="emoji_events" :size="19" class="text-warning" />
            </div>
            <ul class="mt-4 space-y-3">
              <li class="flex items-start gap-2.5">
                <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success-soft text-success"><AppIcon name="check" :size="14" /></span>
                <p class="text-[11px] leading-5 text-on-surface-variant">Mantiene un desempeño <span class="font-semibold text-on-surface">superior</span> en 6 de 8 asignaturas.</p>
              </li>
              <li class="flex items-start gap-2.5">
                <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary"><AppIcon name="trending_up" :size="14" /></span>
                <p class="text-[11px] leading-5 text-on-surface-variant">Mejoró <span class="font-semibold text-on-surface">{{ (growthSubject.p3 - growthSubject.p1).toFixed(1) }}</span> puntos en {{ growthSubject.subject }} durante el periodo.</p>
              </li>
              <li class="flex items-start gap-2.5">
                <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-warning-soft text-warning"><AppIcon name="flag" :size="14" /></span>
                <p class="text-[11px] leading-5 text-on-surface-variant">Sigue fortaleciendo la participación en clase de Ciencias Sociales.</p>
              </li>
            </ul>
          </BaseCard>

          <BaseCard padding="lg">
            <p class="text-[15px] font-semibold text-on-surface">Recomendación del director de grupo</p>
            <div class="mt-3 flex items-center gap-2.5">
              <Avatar name="Carlos Mendoza" :size="36" />
              <div>
                <p class="text-[11.5px] font-semibold text-on-surface">Carlos Mendoza</p>
                <p class="text-[9.5px] text-on-surface-variant">Director de grupo · 10°A</p>
              </div>
            </div>
            <p class="mt-3 rounded-xl bg-surface-low/70 p-3 text-[11px] leading-5 text-on-surface-variant">
              “Camila demuestra constancia y una excelente actitud. Recomendamos mantener los hábitos de estudio y aprovechar las monitorías de matemáticas.”
            </p>
            <BaseButton variant="outline" size="sm" icon="mail" block class="mt-3" to="/portal/mensajes">Escribir al docente</BaseButton>
          </BaseCard>
        </div>
      </div>

      <BaseModal v-model="detailOpen" :title="selectedSubjectDetail ? selectedSubjectDetail.subject : 'Detalle'" description="Desglose de las notas del periodo." size="md">
        <div v-if="selectedSubjectDetail" class="space-y-4">
          <div class="flex items-center gap-3 rounded-2xl bg-surface-low/70 p-4">
            <span class="flex h-12 w-12 items-center justify-center rounded-xl" :style="{ background: selectedSubjectDetail.softColor, color: selectedSubjectDetail.color }">
              <AppIcon :name="selectedSubjectDetail.icon" :size="24" />
            </span>
            <div class="flex-1">
              <p class="text-[14px] font-semibold text-on-surface">{{ selectedSubjectDetail.subject }}</p>
              <p class="text-[10.5px] text-on-surface-variant">Docente: {{ selectedSubjectDetail.teacher }}</p>
            </div>
            <p class="text-[28px] font-bold" :class="gradeTone(selectedSubjectDetail.average) === 'success' ? 'text-success' : 'text-primary'">{{ selectedSubjectDetail.average.toFixed(1) }}</p>
          </div>
          <div class="grid grid-cols-3 gap-2">
            <div v-for="(value, index) in [selectedSubjectDetail.p1, selectedSubjectDetail.p2, selectedSubjectDetail.p3]" :key="index" class="rounded-xl border border-outline-variant/50 p-3 text-center">
              <p class="text-[9px] uppercase tracking-[0.08em] text-on-surface-variant">Corte {{ index + 1 }}</p>
              <p class="mt-1 text-lg font-bold text-on-surface">{{ value.toFixed(1) }}</p>
            </div>
          </div>
          <div class="rounded-xl bg-info-soft/60 p-3">
            <p class="flex items-start gap-2 text-[10.5px] leading-4 text-on-surface-variant">
              <AppIcon name="info" :size="14" class="mt-0.5 text-info" />
              La nota mínima de aprobación es 3.5. El promedio del periodo se calcula con los tres cortes.
            </p>
          </div>
          <div class="flex items-center justify-between rounded-xl bg-surface-low/70 px-3 py-2.5">
            <span class="text-[10.5px] text-on-surface-variant">Valor de la pensión de referencia</span>
            <span class="text-[11px] font-semibold text-on-surface">{{ formatCOP(1250000) }}</span>
          </div>
        </div>
        <template #footer>
          <BaseButton variant="ghost" @click="detailOpen = false">Cerrar</BaseButton>
          <BaseButton icon="description" to="/portal/boletines">Ver boletín</BaseButton>
        </template>
      </BaseModal>
    </template>

    <!-- Modal nueva actividad (admin) -->
    <BaseModal v-model="newGradeOpen" title="Nueva actividad de evaluación" description="Crea una actividad y defínala para un curso. Solo se guarda en la maqueta." size="md">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label class="label">Curso</label>
          <select v-model="gradeForm.course" class="select">
            <option v-for="course in allCourses" :key="course" :value="course">{{ course }}</option>
          </select>
        </div>
        <div>
          <label class="label">Asignatura</label>
          <select v-model="gradeForm.subject" class="select">
            <option v-for="subject in subjectGrades" :key="subject.id" :value="subject.subject">{{ subject.subject }}</option>
          </select>
        </div>
        <div class="sm:col-span-2">
          <label class="label">Nombre de la actividad</label>
          <input v-model="gradeForm.activity" class="input" placeholder="Ej. Taller de refuerzo" />
        </div>
        <div class="sm:col-span-2">
          <label class="label">Peso dentro del periodo (%)</label>
          <input v-model.number="gradeForm.weight" type="number" min="1" max="100" class="input" />
        </div>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="newGradeOpen = false">Cancelar</BaseButton>
        <BaseButton icon="add" @click="saveActivity">Crear actividad</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
