<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { Course } from '@/types'
import { useDemoStore } from '@/stores/demo'
import { courses as seedCourses, DEMO_DATE, teacherSchedule } from '@/mocks/data'
import { formatDateLong, gradeTone } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import StatCard from '@/components/ui/StatCard.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import Avatar from '@/components/ui/Avatar.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { state, showToast } = useDemoStore()
const router = useRouter()

const myCourses = computed(() =>
  seedCourses.filter((course) => ['10°A', '10°B', '11°A'].includes(`${course.grade}${course.section}`)),
)

const search = ref('')
const sortBy = ref<'avance' | 'promedio' | 'asistencia'>('avance')
const viewMode = ref<'grid' | 'list'>('grid')
const detailOpen = ref(false)
const selected = ref<Course | null>(null)

const filtered = computed(() => {
  const query = search.value.trim().toLowerCase()
  const list = myCourses.value.filter((course) => {
    if (!query) return true
    return `${course.grade}${course.section} ${course.director}`.toLowerCase().includes(query)
  })
  return [...list].sort((a, b) => {
    if (sortBy.value === 'promedio') return b.average - a.average
    if (sortBy.value === 'asistencia') return b.attendance - a.attendance
    return b.progress - a.progress
  })
})

const totalStudents = computed(() => myCourses.value.reduce((sum, course) => sum + course.students, 0))
const average = computed(() => {
  if (!myCourses.value.length) return 0
  return myCourses.value.reduce((sum, course) => sum + course.average, 0) / myCourses.value.length
})
const attendance = computed(() => {
  if (!myCourses.value.length) return 0
  return Math.round(myCourses.value.reduce((sum, course) => sum + course.attendance, 0) / myCourses.value.length)
})

const mySubjects = [
  { name: 'Matemáticas', icon: 'calculate', color: '#3755c3', soft: '#e9edff', courses: '10°A · 10°B · 11°A', hours: 12, average: 4.2 },
  { name: 'Física', icon: 'science', color: '#00563a', soft: '#e6f7ef', courses: '11°A', hours: 4, average: 4.0 },
  { name: 'Geometría', icon: 'change_history', color: '#8a5300', soft: '#fff1dc', courses: '10°A · 10°B', hours: 3, average: 4.3 },
]

function studentsOf(course: Course) {
  return state.students.filter(
    (student) => student.grade === course.grade && student.section === course.section,
  )
}

function openDetail(course: Course) {
  selected.value = course
  detailOpen.value = true
}

function exportCourses() {
  showToast('Reporte exportado', 'La exportación a Excel estará disponible en la versión final.', 'info')
}

function goTo(path: string) {
  router.push(path)
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      title="Mis cursos"
      subtitle="Gestiona tus grupos, revisa el avance del periodo y accede rápido a la asistencia y las calificaciones."
      :eyebrow="formatDateLong(DEMO_DATE)"
    >
      <template #actions>
        <BaseButton variant="outline" icon="download" @click="exportCourses">Exportar</BaseButton>
        <BaseButton icon="assignment_add" to="/docente/tareas">Nueva tarea</BaseButton>
      </template>
    </PageHeader>

    <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Cursos asignados" :value="String(myCourses.length)" icon="school" tone="primary" trend="Jornada mañana" trend-label="" trend-direction="neutral" />
      <StatCard label="Estudiantes a cargo" :value="String(totalStudents)" icon="groups" tone="success" trend="3 grupos" trend-label="activos" trend-direction="neutral" />
      <StatCard label="Promedio de mis cursos" :value="average.toFixed(1)" icon="grade" tone="warning" trend="+0.2" trend-label="vs. corte anterior" hint="/ 5.0" />
      <StatCard label="Asistencia promedio" :value="`${attendance}%`" icon="fact_check" tone="secondary" trend="Meta 95%" trend-label="" trend-direction="neutral" />
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <div class="xl:col-span-8">
        <BaseCard padding="sm">
          <div class="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div class="relative flex-1">
              <AppIcon name="search" :size="18" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
              <input v-model="search" type="search" class="input h-10 pl-10" placeholder="Buscar curso o director..." />
            </div>
            <div class="flex items-center gap-2">
              <select v-model="sortBy" class="select h-10 min-w-[150px] text-xs">
                <option value="avance">Ordenar por avance</option>
                <option value="promedio">Ordenar por promedio</option>
                <option value="asistencia">Ordenar por asistencia</option>
              </select>
              <div class="flex rounded-lg bg-surface-low p-0.5">
                <button
                  type="button"
                  class="flex h-8 w-8 items-center justify-center rounded-md transition"
                  :class="viewMode === 'grid' ? 'bg-white text-primary shadow-sm' : 'text-on-surface-variant'"
                  aria-label="Vista de tarjetas"
                  @click="viewMode = 'grid'"
                >
                  <AppIcon name="grid_view" :size="17" />
                </button>
                <button
                  type="button"
                  class="flex h-8 w-8 items-center justify-center rounded-md transition"
                  :class="viewMode === 'list' ? 'bg-white text-primary shadow-sm' : 'text-on-surface-variant'"
                  aria-label="Vista de lista"
                  @click="viewMode = 'list'"
                >
                  <AppIcon name="view_list" :size="17" />
                </button>
              </div>
            </div>
          </div>
        </BaseCard>

        <div v-if="filtered.length" :class="viewMode === 'grid' ? 'mt-4 grid grid-cols-1 gap-4 md:grid-cols-2' : 'mt-4 space-y-3'">
          <BaseCard
            v-for="course in filtered"
            :key="course.id"
            padding="none"
            hover
            class="overflow-hidden"
            :class="viewMode === 'list' ? 'sm:flex sm:items-center' : ''"
          >
            <div class="h-1.5 w-full" :style="{ background: course.accent }" :class="viewMode === 'list' ? 'sm:h-full sm:w-1.5 sm:self-stretch' : ''" />
            <div class="flex-1 p-5">
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-center gap-3">
                  <div class="flex h-11 w-11 items-center justify-center rounded-xl" :style="{ background: `${course.accent}14`, color: course.accent }">
                    <AppIcon name="school" :size="22" />
                  </div>
                  <div>
                    <p class="text-[16px] font-semibold leading-none text-on-surface">{{ course.grade }}{{ course.section }}</p>
                    <p class="mt-1 text-[10.5px] text-on-surface-variant">{{ course.students }} estudiantes · {{ course.subjects }} asignaturas</p>
                  </div>
                </div>
                <BaseBadge tone="success" dot>Activo</BaseBadge>
              </div>

              <div class="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-surface-low/70 p-3">
                <div>
                  <p class="text-[9px] text-on-surface-variant">Promedio</p>
                  <p class="mt-1 text-[13px] font-bold" :class="course.average >= 4 ? 'text-success' : 'text-warning'">{{ course.average.toFixed(1) }}</p>
                </div>
                <div>
                  <p class="text-[9px] text-on-surface-variant">Asistencia</p>
                  <p class="mt-1 text-[13px] font-bold text-on-surface">{{ course.attendance }}%</p>
                </div>
                <div>
                  <p class="text-[9px] text-on-surface-variant">Avance</p>
                  <p class="mt-1 text-[13px] font-bold text-primary">{{ course.progress }}%</p>
                </div>
              </div>

              <div class="mt-4">
                <div class="mb-1.5 flex items-center justify-between text-[10px]">
                  <span class="text-on-surface-variant">Avance del periodo</span>
                  <span class="font-semibold text-on-surface">{{ course.progress }}%</span>
                </div>
                <ProgressBar :value="course.progress" :tone="course.progress >= 70 ? 'success' : 'primary'" height="h-1.5" />
              </div>

              <div class="mt-4 flex items-center justify-between gap-2 border-t border-outline-variant/40 pt-3">
                <span class="flex items-center gap-1 text-[10px] text-on-surface-variant">
                  <AppIcon name="schedule" :size="14" class="text-outline" />
                  {{ course.nextClass }}
                </span>
                <div class="flex items-center gap-1">
                  <BaseButton variant="ghost" size="sm" icon="fact_check" square aria-label="Asistencia" @click="goTo('/docente/asistencia')" />
                  <BaseButton variant="ghost" size="sm" icon="grade" square aria-label="Calificaciones" @click="goTo('/docente/calificaciones')" />
                  <button class="inline-flex items-center gap-1 text-[10.5px] font-semibold text-primary hover:underline" @click="openDetail(course)">
                    Detalle
                    <AppIcon name="arrow_forward" :size="13" />
                  </button>
                </div>
              </div>
            </div>
          </BaseCard>
        </div>
        <BaseCard v-else class="mt-4">
          <EmptyState icon="school" title="No encontramos cursos" description="Ajusta la búsqueda para ver tus grupos asignados." />
        </BaseCard>
      </div>

      <div class="space-y-5 xl:col-span-4">
        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Mis asignaturas</p>
              <p class="mt-1 text-xs text-on-surface-variant">Carga académica del periodo</p>
            </div>
            <BaseBadge tone="primary">3 áreas</BaseBadge>
          </div>
          <div class="mt-4 space-y-2.5">
            <div v-for="subject in mySubjects" :key="subject.name" class="flex items-center gap-3 rounded-xl border border-outline-variant/50 p-3">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" :style="{ background: subject.soft, color: subject.color }">
                <AppIcon :name="subject.icon" :size="18" />
              </span>
              <div class="min-w-0 flex-1">
                <p class="text-[11.5px] font-semibold text-on-surface">{{ subject.name }}</p>
                <p class="mt-0.5 truncate text-[9.5px] text-on-surface-variant">{{ subject.courses }}</p>
              </div>
              <div class="text-right">
                <p class="text-[11.5px] font-bold" :class="subject.average >= 4 ? 'text-success' : 'text-warning'">{{ subject.average.toFixed(1) }}</p>
                <p class="text-[9px] text-outline">{{ subject.hours }} h/sem</p>
              </div>
            </div>
          </div>
        </BaseCard>

        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Mi horario de hoy</p>
              <p class="mt-1 text-xs text-on-surface-variant">Miércoles, 18 de marzo</p>
            </div>
            <BaseButton variant="ghost" size="sm" icon="calendar_month" square aria-label="Ver calendario" to="/docente/calendario" />
          </div>
          <div class="mt-3 space-y-1">
            <div
              v-for="item in teacherSchedule.slice(0, 4)"
              :key="`${item.time}-${item.subject}`"
              class="flex items-center gap-2.5 rounded-xl p-2 transition hover:bg-surface-low/60"
            >
              <span class="w-9 shrink-0 text-[10px] font-bold text-on-surface">{{ item.time }}</span>
              <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" :style="{ background: item.softColor, color: item.color }">
                <AppIcon :name="item.icon" :size="16" />
              </span>
              <div class="min-w-0 flex-1">
                <p class="truncate text-[11px] font-semibold text-on-surface">{{ item.subject }}</p>
                <p class="text-[9px] text-on-surface-variant">{{ item.course }} · {{ item.room }}</p>
              </div>
              <BaseBadge v-if="item.status === 'En curso'" tone="success" dot>Ahora</BaseBadge>
            </div>
          </div>
          <BaseButton variant="outline" size="sm" block class="mt-3" to="/docente/asistencia" icon="fact_check">Registrar asistencia</BaseButton>
        </BaseCard>

        <BaseCard class="bg-gradient-to-br from-primary to-primary-container text-white" padding="lg">
          <div class="flex items-start justify-between">
            <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
              <AppIcon name="auto_awesome" :size="19" />
            </div>
            <AppIcon name="north_east" :size="17" class="text-white/50" />
          </div>
          <p class="mt-4 text-[10px] uppercase tracking-[0.1em] text-white/60">Cierre del Periodo 1</p>
          <p class="mt-1 text-[18px] font-bold leading-tight">Faltan 9 días</p>
          <p class="mt-1 text-[10.5px] leading-4 text-white/65">Recuerda registrar las notas pendientes antes del 27 de marzo.</p>
          <button class="mt-3 inline-flex items-center gap-1 text-[10.5px] font-semibold text-white/85 hover:text-white" @click="goTo('/docente/calificaciones')">
            Completar planillas
            <AppIcon name="arrow_forward" :size="13" />
          </button>
        </BaseCard>
      </div>
    </div>

    <BaseModal v-model="detailOpen" :title="selected ? `Curso ${selected.grade}${selected.section}` : 'Detalle del curso'" description="Resumen del grupo y muestra de estudiantes." size="lg">
      <div v-if="selected" class="space-y-4">
        <div class="flex items-center gap-3 rounded-2xl bg-surface-low/70 p-4">
          <div class="flex h-12 w-12 items-center justify-center rounded-xl text-white" :style="{ background: selected.accent }">
            <AppIcon name="school" :size="24" />
          </div>
          <div class="flex-1">
            <p class="text-[14px] font-semibold text-on-surface">{{ selected.grade }}{{ selected.section }}</p>
            <p class="text-[10.5px] text-on-surface-variant">{{ selected.director }} · {{ selected.schedule }}</p>
          </div>
          <BaseBadge tone="success" dot>Activo</BaseBadge>
        </div>

        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div class="rounded-xl bg-surface-low p-3 text-center"><p class="text-[9px] text-on-surface-variant">Estudiantes</p><p class="mt-1 text-lg font-bold">{{ selected.students }}</p></div>
          <div class="rounded-xl bg-success-soft p-3 text-center"><p class="text-[9px] text-on-surface-variant">Promedio</p><p class="mt-1 text-lg font-bold text-success">{{ selected.average.toFixed(1) }}</p></div>
          <div class="rounded-xl bg-primary-soft p-3 text-center"><p class="text-[9px] text-on-surface-variant">Asistencia</p><p class="mt-1 text-lg font-bold text-primary">{{ selected.attendance }}%</p></div>
          <div class="rounded-xl bg-warning-soft p-3 text-center"><p class="text-[9px] text-on-surface-variant">Avance</p><p class="mt-1 text-lg font-bold text-warning">{{ selected.progress }}%</p></div>
        </div>

        <div class="rounded-xl border border-outline-variant/50">
          <div class="flex items-center justify-between border-b border-outline-variant/40 px-4 py-2.5">
            <p class="text-[11px] font-semibold text-on-surface">Muestra de estudiantes</p>
            <BaseBadge tone="neutral">{{ studentsOf(selected).length }} en la maqueta</BaseBadge>
          </div>
          <div v-if="studentsOf(selected).length" class="divide-y divide-outline-variant/40">
            <div v-for="student in studentsOf(selected)" :key="student.id" class="flex items-center gap-2.5 px-4 py-2.5">
              <Avatar :name="`${student.firstName} ${student.lastName}`" :size="30" />
              <div class="min-w-0 flex-1">
                <p class="truncate text-[11px] font-semibold text-on-surface">{{ student.firstName }} {{ student.lastName }}</p>
                <p class="text-[9px] text-on-surface-variant">{{ student.id }}</p>
              </div>
              <span class="text-[11px] font-bold" :class="gradeTone(student.average) === 'success' ? 'text-success' : gradeTone(student.average) === 'warning' ? 'text-warning' : 'text-error'">
                {{ student.average.toFixed(1) }}
              </span>
              <BaseBadge :tone="student.risk === 'low' ? 'success' : student.risk === 'medium' ? 'warning' : 'error'" dot>
                {{ student.risk === 'low' ? 'Al día' : student.risk === 'medium' ? 'Seguimiento' : 'Riesgo' }}
              </BaseBadge>
            </div>
          </div>
          <p v-else class="px-4 py-6 text-center text-[11px] text-on-surface-variant">No hay estudiantes registrados en la maqueta para este grupo.</p>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="detailOpen = false">Cerrar</BaseButton>
        <BaseButton variant="outline" icon="fact_check" to="/docente/asistencia">Asistencia</BaseButton>
        <BaseButton icon="grade" to="/docente/calificaciones">Calificaciones</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
