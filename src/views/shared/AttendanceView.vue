<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { AttendanceStatus } from '@/types'
import { useDemoStore } from '@/stores/demo'
import { attendanceHistory, currentStudent, DEMO_DATE, initialAttendance } from '@/mocks/data'
import { attendanceLabel, formatDateLong, formatDateMonth, formatDateNumeric } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import Avatar from '@/components/ui/Avatar.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import DonutChart from '@/components/ui/DonutChart.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { state, showToast } = useDemoStore()

const isAdmin = computed(() => state.role === 'admin')
const isTeacher = computed(() => state.role === 'teacher')
const isPortal = computed(() => state.role === 'portal')

const pageTitle = computed(() => (isPortal.value ? 'Asistencia de Camila' : isAdmin.value ? 'Control de asistencia' : 'Registrar asistencia'))
const pageSubtitle = computed(() => {
  if (isPortal.value) return 'Consulta el historial de asistencia y envía justificaciones de forma sencilla.'
  if (isAdmin.value) return 'Supervisa la asistencia de los cursos y detecta a tiempo a los estudiantes que requieren acompañamiento.'
  return 'Registra la asistencia diaria de tus estudiantes y deja las observaciones del día.'
})
const pageEyebrow = computed(() => (isPortal.value ? 'Periodo 1 · 2026' : formatDateLong(DEMO_DATE)))

const selectedCourse = ref('10°A')
const date = ref('2026-03-18')
const search = ref('')
const statuses = reactive<Record<string, AttendanceStatus>>({ ...initialAttendance })
const notes = reactive<Record<string, string>>({})
const saving = ref(false)

const courseOptions = computed(() =>
  isTeacher.value ? ['10°A', '10°B', '11°A'] : ['10°A', '10°B', '11°A', '11°B', '9°A', '8°A'],
)

const courseStudents = computed(() => {
  const [grade, section] = selectedCourse.value.split('°')
  return state.students.filter((student) => student.grade === `${grade}°` && student.section === section)
})

const filteredStudents = computed(() => {
  const query = search.value.trim().toLowerCase()
  if (!query) return courseStudents.value
  return courseStudents.value.filter((student) =>
    `${student.firstName} ${student.lastName}`.toLowerCase().includes(query),
  )
})

function statusOf(studentId: string): AttendanceStatus {
  return statuses[studentId] || 'present'
}

const summary = computed(() => {
  const result = { present: 0, absent: 0, late: 0, excused: 0 }
  courseStudents.value.forEach((student) => {
    result[statusOf(student.id)]++
  })
  return result
})

const attendanceRate = computed(() => {
  const total = courseStudents.value.length
  if (!total) return 0
  return Math.round(((summary.value.present + summary.value.late + summary.value.excused) / total) * 100)
})

const statusConfig: Record<AttendanceStatus, { label: string; short: string; tone: 'success' | 'error' | 'warning' | 'info'; active: string; cell: string; dot: string }> = {
  present: { label: 'Presente', short: 'P', tone: 'success', active: 'bg-tertiary-container text-white shadow-sm', cell: 'bg-success-soft text-success', dot: 'bg-success' },
  absent: { label: 'Ausente', short: 'A', tone: 'error', active: 'bg-error text-white shadow-sm', cell: 'bg-error-soft text-error', dot: 'bg-error' },
  late: { label: 'Retardo', short: 'R', tone: 'warning', active: 'bg-warning text-white shadow-sm', cell: 'bg-warning-soft text-warning', dot: 'bg-warning' },
  excused: { label: 'Justificado', short: 'J', tone: 'info', active: 'bg-secondary text-white shadow-sm', cell: 'bg-secondary-soft text-secondary', dot: 'bg-secondary' },
}

const statusButtons: AttendanceStatus[] = ['present', 'absent', 'late', 'excused']

function setStatus(id: string, status: AttendanceStatus) {
  statuses[id] = status
}

function markAllPresent() {
  courseStudents.value.forEach((student) => {
    statuses[student.id] = 'present'
  })
  showToast('Asistencia actualizada', 'Todos los estudiantes se marcaron como presentes.', 'success')
}

function saveAttendance() {
  saving.value = true
  window.setTimeout(() => {
    saving.value = false
    showToast('Asistencia guardada', `Se registró la asistencia de ${selectedCourse.value} para el ${formatDateNumeric(date.value)}.`, 'success')
  }, 550)
}

function exportAttendance() {
  showToast('Reporte de asistencia', 'La exportación en PDF estará disponible en la versión final.', 'info')
}

const justificationOpen = ref(false)
const justification = reactive({
  date: '2026-03-19',
  type: 'Cita médica',
  reason: '',
})

function saveJustification() {
  if (!justification.reason.trim()) {
    showToast('Falta el motivo', 'Describe brevemente el motivo de la inasistencia.', 'warning')
    return
  }
  justificationOpen.value = false
  showToast('Justificación enviada', 'Dirección de grupo revisará la solicitud en la maqueta.', 'success')
  justification.reason = ''
}

// Portal: calendario de asistencia
const currentMonth = ref(new Date(2026, 2, 1))
const monthLabel = computed(() => formatDateMonth(currentMonth.value))
const weekdayLabels = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

const calendarCells = computed(() => {
  const year = currentMonth.value.getFullYear()
  const month = currentMonth.value.getMonth()
  const firstWeekday = new Date(year, month, 1).getDay()
  const offset = (firstWeekday + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: Array<{ day: number | null; date?: string; status?: AttendanceStatus; weekend?: boolean; note?: string }> = []
  for (let index = 0; index < offset; index++) cells.push({ day: null })
  for (let day = 1; day <= daysInMonth; day++) {
    const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    const record = attendanceHistory.find((item) => item.date === dateString)
    const weekday = new Date(year, month, day).getDay()
    cells.push({
      day,
      date: dateString,
      status: record?.status,
      weekend: weekday === 0 || weekday === 6,
      note: record?.note,
    })
  }
  return cells
})

function changeMonth(delta: number) {
  currentMonth.value = new Date(currentMonth.value.getFullYear(), currentMonth.value.getMonth() + delta, 1)
}

const portalSummary = computed(() => {
  const result = { present: 0, absent: 0, late: 0, excused: 0 }
  attendanceHistory.forEach((record) => {
    result[record.status]++
  })
  return result
})

const portalAttendanceRate = computed(() => {
  const total = attendanceHistory.length
  return Math.round(((portalSummary.value.present + portalSummary.value.late + portalSummary.value.excused) / total) * 100)
})

const recentRecords = computed(() => [...attendanceHistory].reverse().slice(0, 7))
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader :title="pageTitle" :subtitle="pageSubtitle" :eyebrow="pageEyebrow">
      <template #actions>
        <BaseButton v-if="isAdmin" variant="outline" icon="download" @click="exportAttendance">Exportar reporte</BaseButton>
        <BaseButton v-if="isAdmin" variant="outline" icon="tune" @click="showToast('Configuración de jornada', 'La parametrización de horarios estará disponible pronto.', 'info')">
          Configurar jornada
        </BaseButton>
        <BaseButton v-if="isTeacher" variant="outline" icon="history" @click="showToast('Historial de asistencia', 'Consulta de periodos anteriores simulada.', 'info')">
          Historial
        </BaseButton>
        <BaseButton v-if="isTeacher" icon="save" :loading="saving" @click="saveAttendance">Guardar asistencia</BaseButton>
        <BaseButton v-if="isPortal" icon="note_add" @click="justificationOpen = true">Justificar ausencia</BaseButton>
      </template>
    </PageHeader>

    <!-- Vista administrativa / docente -->
    <template v-if="!isPortal">
      <div class="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <BaseCard class="gradient-primary relative overflow-hidden text-white xl:col-span-4" padding="lg">
          <div class="hero-pattern absolute inset-0 opacity-50" />
          <div class="relative">
            <div class="flex items-start justify-between">
              <div>
                <p class="text-[10px] font-semibold uppercase tracking-[0.11em] text-white/60">Asistencia del curso</p>
                <p class="mt-2 text-[15px] font-semibold">{{ selectedCourse }} · Jornada mañana</p>
              </div>
              <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                <AppIcon name="fact_check" :size="19" />
              </div>
            </div>
            <p class="mt-7 text-[52px] font-bold leading-none tracking-[-0.05em]">{{ attendanceRate }}%</p>
            <p class="mt-2 text-[11px] text-white/65">{{ courseStudents.length }} estudiantes · {{ formatDateNumeric(date) }}</p>
            <div class="mt-5">
              <div class="mb-1.5 flex items-center justify-between text-[10px] text-white/70">
                <span>Meta institucional 95%</span>
                <span class="font-semibold text-white">{{ attendanceRate >= 95 ? 'Cumplida' : 'En camino' }}</span>
              </div>
              <div class="h-2 overflow-hidden rounded-full bg-white/15">
                <div class="h-full rounded-full bg-[#6ffbbe]" :style="{ width: `${attendanceRate}%` }" />
              </div>
            </div>
          </div>
        </BaseCard>

        <div class="grid grid-cols-2 gap-3.5 sm:grid-cols-4 xl:col-span-8">
          <BaseCard class="flex flex-col justify-between">
            <div class="flex items-center justify-between"><span class="text-[10.5px] text-on-surface-variant">Presentes</span><span class="h-2 w-2 rounded-full bg-success" /></div>
            <p class="mt-5 text-[28px] font-bold leading-none text-on-surface">{{ summary.present }}</p>
            <p class="mt-2 text-[9.5px] text-on-surface-variant">de {{ courseStudents.length }} estudiantes</p>
          </BaseCard>
          <BaseCard class="flex flex-col justify-between">
            <div class="flex items-center justify-between"><span class="text-[10.5px] text-on-surface-variant">Ausentes</span><span class="h-2 w-2 rounded-full bg-error" /></div>
            <p class="mt-5 text-[28px] font-bold leading-none text-error">{{ summary.absent }}</p>
            <p class="mt-2 text-[9.5px] text-on-surface-variant">requieren justificación</p>
          </BaseCard>
          <BaseCard class="flex flex-col justify-between">
            <div class="flex items-center justify-between"><span class="text-[10.5px] text-on-surface-variant">Retardos</span><span class="h-2 w-2 rounded-full bg-warning" /></div>
            <p class="mt-5 text-[28px] font-bold leading-none text-warning">{{ summary.late }}</p>
            <p class="mt-2 text-[9.5px] text-on-surface-variant">llegadas tarde</p>
          </BaseCard>
          <BaseCard class="flex flex-col justify-between">
            <div class="flex items-center justify-between"><span class="text-[10.5px] text-on-surface-variant">Justificados</span><span class="h-2 w-2 rounded-full bg-secondary" /></div>
            <p class="mt-5 text-[28px] font-bold leading-none text-secondary">{{ summary.excused }}</p>
            <p class="mt-2 text-[9.5px] text-on-surface-variant">con soporte</p>
          </BaseCard>
        </div>
      </div>

      <BaseCard class="mt-5" padding="sm">
        <div class="flex flex-col gap-3 xl:flex-row xl:items-end">
          <div class="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label class="label">Curso / sección</label>
              <select v-model="selectedCourse" class="select h-10 text-xs">
                <option v-for="course in courseOptions" :key="course" :value="course">{{ course }}</option>
              </select>
            </div>
            <div>
              <label class="label">Fecha</label>
              <input v-model="date" type="date" class="input h-10 text-xs" />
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
            <BaseButton v-if="isTeacher" variant="outline" icon="done_all" @click="markAllPresent">Marcar todos presentes</BaseButton>
            <BaseButton v-if="isTeacher" icon="save" :loading="saving" @click="saveAttendance">Guardar</BaseButton>
            <BaseButton v-if="isAdmin" variant="outline" icon="download" @click="exportAttendance">Exportar</BaseButton>
          </div>
        </div>
      </BaseCard>

      <BaseCard class="mt-5" padding="none">
        <div class="flex flex-col gap-2 border-b border-outline-variant/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Lista de asistencia · {{ selectedCourse }}</p>
            <p class="mt-1 text-xs text-on-surface-variant">{{ formatDateLong(new Date(`${date}T12:00:00`)) }}</p>
          </div>
          <div class="flex items-center gap-3 text-[10.5px] text-on-surface-variant">
            <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-success" /> {{ summary.present }} presentes</span>
            <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-error" /> {{ summary.absent }} ausentes</span>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="data-table">
            <thead>
              <tr>
                <th class="w-10">Nº</th>
                <th>Estudiante</th>
                <th v-if="isTeacher">Estado</th>
                <th v-if="isAdmin">Estado</th>
                <th>Observaciones</th>
                <th v-if="isAdmin">Acudiente</th>
                <th class="text-right">{{ isTeacher ? 'Registro' : 'Detalle' }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(student, index) in filteredStudents" :key="student.id">
                <td class="text-[11px] text-outline">{{ String(index + 1).padStart(2, '0') }}</td>
                <td>
                  <div class="flex items-center gap-2.5">
                    <Avatar :name="`${student.firstName} ${student.lastName}`" :size="34" />
                    <div class="min-w-0">
                      <p class="truncate text-[12px] font-semibold text-on-surface">{{ student.firstName }} {{ student.lastName }}</p>
                      <p class="text-[9.5px] text-on-surface-variant">{{ student.id }} · {{ student.grade }}{{ student.section }}</p>
                    </div>
                  </div>
                </td>
                <td v-if="isTeacher">
                  <div class="inline-flex gap-0.5 rounded-lg bg-surface-low p-1">
                    <button
                      v-for="status in statusButtons"
                      :key="status"
                      type="button"
                      class="rounded-md px-2.5 py-1.5 text-[9.5px] font-semibold transition"
                      :class="statusOf(student.id) === status ? statusConfig[status].active : 'text-on-surface-variant hover:bg-white'"
                      @click="setStatus(student.id, status)"
                    >
                      {{ statusConfig[status].label }}
                    </button>
                  </div>
                </td>
                <td v-if="isAdmin">
                  <BaseBadge :tone="statusConfig[statusOf(student.id)].tone" dot>
                    {{ statusConfig[statusOf(student.id)].label }}
                  </BaseBadge>
                </td>
                <td>
                  <input
                    v-if="isTeacher"
                    v-model="notes[student.id]"
                    type="text"
                    class="w-full rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-[11px] text-on-surface outline-none transition placeholder:text-outline hover:bg-surface-low focus:border-outline-variant focus:bg-white"
                    placeholder="Añadir observación..."
                  />
                  <span v-else class="text-[11px] text-on-surface-variant">{{ notes[student.id] || 'Sin observaciones' }}</span>
                </td>
                <td v-if="isAdmin">
                  <p class="text-[10.5px] font-medium text-on-surface">{{ student.guardian }}</p>
                  <p class="text-[9.5px] text-on-surface-variant">{{ student.guardianPhone }}</p>
                </td>
                <td class="text-right">
                  <BaseButton v-if="isAdmin" variant="ghost" size="sm" icon="mail" square aria-label="Contactar acudiente" @click="showToast('Mensaje al acudiente', `Se abrirá una conversación con ${student.guardian}.`, 'info')" />
                  <BaseBadge v-else :tone="statusConfig[statusOf(student.id)].tone" dot>{{ statusConfig[statusOf(student.id)].label }}</BaseBadge>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="flex flex-col gap-3 border-t border-outline-variant/40 bg-surface-low/40 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p class="flex items-center gap-1.5 text-[10px] text-on-surface-variant">
            <AppIcon name="info" :size="14" class="text-outline" />
            {{ isTeacher ? 'Los cambios se guardan al finalizar la jornada.' : 'Vista de supervisión · Los registros los actualiza el docente.' }}
          </p>
          <BaseButton v-if="isTeacher" icon="save" size="sm" :loading="saving" @click="saveAttendance">Guardar asistencia</BaseButton>
        </div>
      </BaseCard>
    </template>

    <!-- Vista del portal familiar -->
    <template v-else>
      <div class="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <BaseCard>
          <div class="flex items-center justify-between"><span class="text-[10.5px] text-on-surface-variant">Asistencia</span><AppIcon name="verified" :size="17" class="text-success" /></div>
          <p class="mt-4 text-[26px] font-bold text-success">{{ portalAttendanceRate }}%</p>
          <p class="mt-1 text-[9.5px] text-on-surface-variant">Periodo 1</p>
        </BaseCard>
        <BaseCard>
          <div class="flex items-center justify-between"><span class="text-[10.5px] text-on-surface-variant">Presentes</span><AppIcon name="check_circle" :size="17" class="text-success" /></div>
          <p class="mt-4 text-[26px] font-bold text-on-surface">{{ portalSummary.present }}</p>
          <p class="mt-1 text-[9.5px] text-on-surface-variant">de 20 días</p>
        </BaseCard>
        <BaseCard>
          <div class="flex items-center justify-between"><span class="text-[10.5px] text-on-surface-variant">Retardos</span><AppIcon name="schedule" :size="17" class="text-warning" /></div>
          <p class="mt-4 text-[26px] font-bold text-warning">{{ portalSummary.late }}</p>
          <p class="mt-1 text-[9.5px] text-on-surface-variant">llegadas tarde</p>
        </BaseCard>
        <BaseCard>
          <div class="flex items-center justify-between"><span class="text-[10.5px] text-on-surface-variant">Justificados</span><AppIcon name="verified_user" :size="17" class="text-secondary" /></div>
          <p class="mt-4 text-[26px] font-bold text-secondary">{{ portalSummary.excused }}</p>
          <p class="mt-1 text-[9.5px] text-on-surface-variant">con soporte</p>
        </BaseCard>
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
        <BaseCard class="xl:col-span-7" padding="lg">
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Calendario de asistencia</p>
              <p class="mt-1 text-xs capitalize text-on-surface-variant">{{ monthLabel }}</p>
            </div>
            <div class="flex items-center gap-1">
              <button class="flex h-8 w-8 items-center justify-center rounded-lg border border-outline-variant/60 text-on-surface-variant transition hover:bg-surface-low" aria-label="Mes anterior" @click="changeMonth(-1)"><AppIcon name="chevron_left" :size="17" /></button>
              <button class="flex h-8 w-8 items-center justify-center rounded-lg border border-outline-variant/60 text-on-surface-variant transition hover:bg-surface-low" aria-label="Mes siguiente" @click="changeMonth(1)"><AppIcon name="chevron_right" :size="17" /></button>
            </div>
          </div>

          <div class="mt-5 grid grid-cols-7 gap-1.5">
            <div v-for="day in weekdayLabels" :key="day" class="pb-1 text-center text-[9px] font-bold uppercase tracking-[0.06em] text-outline">{{ day }}</div>
            <div v-for="(cell, index) in calendarCells" :key="index" class="min-h-[48px] sm:min-h-[56px]">
              <div
                v-if="cell.day"
                class="flex h-full flex-col rounded-xl border p-1.5 transition sm:p-2"
                :class="[
                  cell.status ? `${statusConfig[cell.status].cell} border-transparent` : 'border-outline-variant/40',
                  cell.weekend && !cell.status ? 'bg-surface-low/40' : '',
                  cell.date === '2026-03-18' ? 'ring-2 ring-primary/20' : '',
                ]"
                :title="cell.note || (cell.status ? attendanceLabel(cell.status) : 'Sin registro')"
              >
                <span class="text-[10px] font-semibold" :class="cell.status ? '' : 'text-on-surface-variant'">{{ cell.day }}</span>
                <span v-if="cell.status" class="mt-auto flex items-center gap-1 text-[8px] font-semibold sm:text-[9px]">
                  <span class="h-1.5 w-1.5 rounded-full" :class="statusConfig[cell.status].dot" />
                  <span class="hidden sm:inline">{{ statusConfig[cell.status].short }}</span>
                </span>
                <span v-else-if="cell.weekend" class="mt-auto text-[8px] text-outline">—</span>
              </div>
            </div>
          </div>

          <div class="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-outline-variant/40 pt-4 text-[9.5px] text-on-surface-variant">
            <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-success" /> Presente</span>
            <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-error" /> Ausente</span>
            <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-warning" /> Retardo</span>
            <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-secondary" /> Justificado</span>
          </div>
        </BaseCard>

        <div class="space-y-5 xl:col-span-5">
          <BaseCard padding="lg">
            <div class="flex items-start justify-between">
              <div>
                <p class="text-[15px] font-semibold text-on-surface">Resumen del periodo</p>
                <p class="mt-1 text-xs text-on-surface-variant">Asistencia acumulada de Camila</p>
              </div>
              <BaseBadge tone="success">Muy buena</BaseBadge>
            </div>
            <div class="grid grid-cols-2 items-center gap-3">
              <DonutChart :series="[portalSummary.present, portalSummary.late, portalSummary.absent, portalSummary.excused]" :labels="['Presentes', 'Retardos', 'Ausentes', 'Justificados']" :colors="['#00563a', '#8a5300', '#ba1a1a', '#5b598c']" :height="185" :total="`${portalAttendanceRate}%`" total-label="Asistencia" />
              <div class="space-y-2.5">
                <div v-for="item in [
                  { label: 'Presentes', value: portalSummary.present, color: '#00563a' },
                  { label: 'Retardos', value: portalSummary.late, color: '#8a5300' },
                  { label: 'Ausentes', value: portalSummary.absent, color: '#ba1a1a' },
                  { label: 'Justificados', value: portalSummary.excused, color: '#5b598c' },
                ]" :key="item.label" class="flex items-center justify-between gap-2">
                  <span class="flex items-center gap-1.5 text-[10px] text-on-surface-variant"><span class="h-2 w-2 rounded-full" :style="{ background: item.color }" />{{ item.label }}</span>
                  <span class="text-[10.5px] font-bold text-on-surface">{{ item.value }}</span>
                </div>
              </div>
            </div>
            <div class="mt-2 rounded-xl bg-success-soft/50 p-3">
              <p class="flex items-start gap-2 text-[10px] leading-4 text-on-surface-variant">
                <AppIcon name="info" :size="14" class="mt-0.5 text-success" />
                La asistencia de Camila está por encima del promedio del curso. ¡Sigue así!
              </p>
            </div>
          </BaseCard>

          <BaseCard padding="none">
            <div class="flex items-center justify-between gap-3 px-5 pt-5">
              <div>
                <p class="text-[15px] font-semibold text-on-surface">Últimos registros</p>
                <p class="mt-1 text-xs text-on-surface-variant">Movimientos recientes</p>
              </div>
              <AppIcon name="history" :size="18" class="text-outline" />
            </div>
            <div class="mt-3 divide-y divide-outline-variant/40">
              <div v-for="record in recentRecords.slice(0, 5)" :key="record.date" class="flex items-center gap-3 px-5 py-2.5">
                <div class="flex h-8 w-8 items-center justify-center rounded-lg" :class="statusConfig[record.status].cell">
                  <AppIcon :name="record.status === 'present' ? 'check' : record.status === 'absent' ? 'close' : record.status === 'late' ? 'schedule' : 'verified'" :size="15" />
                </div>
                <div class="min-w-0 flex-1">
                  <p class="text-[11px] font-semibold text-on-surface">{{ formatDateNumeric(record.date) }}</p>
                  <p class="truncate text-[9.5px] text-on-surface-variant">{{ record.note || 'Sin observaciones' }}</p>
                </div>
                <BaseBadge :tone="statusConfig[record.status].tone" dot>{{ statusConfig[record.status].label }}</BaseBadge>
              </div>
            </div>
            <button class="flex w-full items-center justify-center gap-1 border-t border-outline-variant/40 py-2.5 text-[10.5px] font-semibold text-primary hover:bg-surface-low" @click="showToast('Historial completo', 'El historial detallado estará disponible próximamente.', 'info')">
              Ver historial completo
              <AppIcon name="arrow_forward" :size="13" />
            </button>
          </BaseCard>
        </div>
      </div>
    </template>

    <BaseModal v-model="justificationOpen" title="Justificar una ausencia" description="Envía el soporte para que dirección de grupo revise la novedad." size="md">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label class="label">Fecha</label>
          <input v-model="justification.date" type="date" class="input" />
        </div>
        <div>
          <label class="label">Tipo de novedad</label>
          <select v-model="justification.type" class="select">
            <option>Cita médica</option>
            <option>Calamidad doméstica</option>
            <option>Viaje familiar</option>
            <option>Otro</option>
          </select>
        </div>
        <div class="sm:col-span-2">
          <label class="label">Motivo</label>
          <textarea v-model="justification.reason" class="textarea" rows="4" placeholder="Describe brevemente el motivo de la ausencia..." />
        </div>
        <div class="sm:col-span-2 flex items-center gap-2 rounded-xl bg-surface-low/70 p-3">
          <AppIcon name="attach_file" :size="17" class="text-outline" />
          <span class="text-[10.5px] text-on-surface-variant">Adjuntar soporte (PDF o imagen)</span>
          <button class="ml-auto text-[10.5px] font-semibold text-primary hover:underline" @click="showToast('Adjuntar soporte', 'La carga de archivos es simulada.', 'info')">Seleccionar archivo</button>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="justificationOpen = false">Cancelar</BaseButton>
        <BaseButton icon="send" @click="saveJustification">Enviar justificación</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
